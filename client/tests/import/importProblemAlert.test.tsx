import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import en from '@/locales/en/transactions.json';
import he from '@/locales/he/transactions.json';
import ImportProblemAlert from '@/pages/Import/ImportProblemAlert';
import { ImportProblem } from '@/pages/Import/utils/importProblem';

const readHebrew = (key: string): string =>
  key
    .split('.')
    .reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], he) as string;

vi.mock('react-i18next', () => ({
  useTranslation: (namespace: string) => ({
    t: (key: string, values: Record<string, string> = {}) =>
      namespace === 'transactions'
        ? Object.entries(values).reduce(
            (text, [name, value]) => text.replace(`{{${name}}}`, value),
            readHebrew(key)
          )
        : key,
  }),
}));
vi.mock('@/providers/SnackbarProvider', () => ({ useSnackbar: () => ({ alertError: vi.fn() }) }));

const mailBody = (problem: ImportProblem): string => {
  render(<ImportProblemAlert problem={problem} />);
  const link = screen.getByRole('link') as HTMLAnchorElement;
  const [address, query] = link.getAttribute('href')!.split('?');

  expect(address).toBe('mailto:support@lyra-il.com');

  return new URLSearchParams(query).get('body')!;
};

describe('the help shown when an import fails', () => {
  afterEach(cleanup);

  it('says what went wrong, what to try and where to write', () => {
    render(<ImportProblemAlert problem="unknownColumns" />);

    expect(screen.getByText(he.importWizard.problem.unknownColumns.title)).toBeTruthy();
    expect(screen.getByText(he.importWizard.problem.unknownColumns.tip)).toBeTruthy();
    expect(screen.getByText('support@lyra-il.com')).toBeTruthy();
  });

  it('opens a mail that asks for the bank and the column names only', () => {
    const body = mailBody('unknownColumns');

    expect(body).toContain('הבנק או חברת האשראי:');
    expect(body).toContain('רק הכותרות, בלי עסקאות');
    expect(body).toContain(he.importWizard.problem.unknownColumns.title);
  });

  it('asks what happened, not for columns, when saving failed', () => {
    const body = mailBody('notSaved');

    expect(body).toContain('מה קרה:');
    expect(body).not.toContain('שמות העמודות');
  });

  it('has the same problems in Hebrew and English', () => {
    expect(Object.keys(en.importWizard.problem)).toEqual(Object.keys(he.importWizard.problem));
  });
});
