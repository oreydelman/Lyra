/* Existing violations are recorded in lint-baseline.json. A file fails only when it has more
   violations of a rule than recorded there, so old code keeps passing and new code must comply. */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE_PATH = path.join(ROOT, 'lint-baseline.json');
const WORKSPACES = ['client', 'server'];
const shouldUpdate = process.argv.includes('--update');

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

const collectRuleIds = ({ rules, overrides }) =>
  new Set([rules, ...overrides.map(override => override.rules)].flatMap(Object.keys));

const rejectParseErrors = results => {
  const broken = results.filter(({ fatalErrorCount }) => fatalErrorCount > 0);

  if (broken.length > 0) {
    const details = broken.map(({ filePath, messages }) => `${filePath}: ${messages[0].message}`);

    throw new Error(`Files that could not be parsed:\n${details.join('\n')}`);
  }
};

const lintWorkspace = async workspace => {
  const cwd = path.join(ROOT, workspace);
  const configPath = path.join(cwd, '.eslintrc.rules.json');
  const { ESLint } = createRequire(path.join(cwd, 'package.json'))('eslint');
  const eslint = new ESLint({
    cwd,
    overrideConfigFile: configPath,
    overrideConfig: { parserOptions: { tsconfigRootDir: cwd } },
    extensions: ['.ts', '.tsx'],
  });
  const ruleIds = collectRuleIds(readJson(configPath));
  const results = await eslint.lintFiles(['.']);

  rejectParseErrors(results);

  return results.flatMap(({ filePath, messages }) =>
    messages
      .filter(({ ruleId }) => ruleIds.has(ruleId))
      .map(({ ruleId, message, line }) => ({
        file: path.relative(ROOT, filePath).replaceAll('\\', '/'),
        // One ESLint rule covers several of our syntax rules, told apart by their message.
        rule: ruleId === 'no-restricted-syntax' ? message : ruleId,
        message,
        line,
      }))
  );
};

const countByFileAndRule = violations => {
  const counts = {};

  for (const { file, rule } of violations) {
    counts[file] ??= {};
    counts[file][rule] = (counts[file][rule] ?? 0) + 1;
  }

  return counts;
};

const sortKeys = record =>
  Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : 1)));

const writeBaseline = counts => {
  const sorted = sortKeys(
    Object.fromEntries(Object.entries(counts).map(([file, rules]) => [file, sortKeys(rules)]))
  );

  fs.writeFileSync(BASELINE_PATH, `${JSON.stringify(sorted, null, 2)}\n`);
};

const findIncreases = (counts, baseline) =>
  Object.entries(counts).flatMap(([file, rules]) =>
    Object.entries(rules)
      .map(([rule, count]) => ({ file, rule, count, allowed: baseline[file]?.[rule] ?? 0 }))
      .filter(({ count, allowed }) => count > allowed)
  );

const countImproved = (counts, baseline) =>
  Object.entries(baseline).flatMap(([file, rules]) =>
    Object.entries(rules).filter(([rule, allowed]) => (counts[file]?.[rule] ?? 0) < allowed)
  ).length;

const reportIncreases = (increases, violations) => {
  for (const { file, rule, count, allowed } of increases) {
    console.error(`\n${file}: ${count} found, ${allowed} allowed`);
    violations
      .filter(violation => violation.file === file && violation.rule === rule)
      .forEach(({ line, message }) => console.error(`  line ${line}: ${message}`));
  }
};

const violations = (await Promise.all(WORKSPACES.map(lintWorkspace))).flat();
const counts = countByFileAndRule(violations);

if (shouldUpdate) {
  writeBaseline(counts);
  console.log(`Baseline saved: ${violations.length} existing violations.`);
} else {
  const baseline = readJson(BASELINE_PATH);
  const increases = findIncreases(counts, baseline);
  const improved = countImproved(counts, baseline);

  reportIncreases(increases, violations);

  if (increases.length > 0) {
    console.error('\nNew code must follow the rules in CLAUDE.md. Fix the lines above.');
    process.exitCode = 1;
  } else {
    console.log('No new rule violations.');
  }

  if (improved > 0) {
    console.log(`${improved} counts went down. Run "npm run lint:rules:update" to lock that in.`);
  }
}
