export const countByFileAndRule = violations => {
  const counts = {};

  for (const { file, rule } of violations) {
    counts[file] ??= {};
    counts[file][rule] = (counts[file][rule] ?? 0) + 1;
  }

  return counts;
};

export const findIncreases = (counts, baseline) =>
  Object.entries(counts).flatMap(([file, rules]) =>
    Object.entries(rules)
      .map(([rule, count]) => ({ file, rule, count, allowed: baseline[file]?.[rule] ?? 0 }))
      .filter(({ count, allowed }) => count > allowed)
  );

export const countImproved = (counts, baseline) =>
  Object.entries(baseline).flatMap(([file, rules]) =>
    Object.entries(rules).filter(([rule, allowed]) => (counts[file]?.[rule] ?? 0) < allowed)
  ).length;
