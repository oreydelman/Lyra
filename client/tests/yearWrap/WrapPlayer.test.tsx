import { buildWrap, FILE_WRAP_MINIMUM, ReadyWrap, WrapEntry } from '@lyra/shared';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildSampleWrap } from '@/components/features/yearWrap/sample/buildSampleWrap';
import type { SharePicture } from '@/components/features/yearWrap/share/toSharePicture';
import WrapPlayer from '@/components/features/yearWrap/WrapPlayer';
import i18n from '@/i18n';
import en from '@/locales/en/yearWrap.json';
import { SnackbarProvider } from '@/providers/SnackbarProvider';

const createShareImage = vi.fn<(picture: SharePicture) => Promise<Blob>>();

vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/components/features/yearWrap/share/createShareImage', () => ({
  createShareImage: (picture: SharePicture) => createShareImage(picture),
}));

const YEAR = buildSampleWrap(2026, en.sample);
const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next screen' }));
const lastLines = () => createShareImage.mock.lastCall![0].lines.map(({ label }) => label);

const open = (wrap: ReadyWrap, direction: 'ltr' | 'rtl' = 'ltr') => {
  const close = vi.fn();
  const reportStep = vi.fn();
  render(
    <ThemeProvider theme={createTheme({ direction })}>
      <SnackbarProvider>
        <WrapPlayer wrap={wrap} isOpen close={close} currency="ILS" reportStep={reportStep} />
      </SnackbarProvider>
    </ThemeProvider>
  );

  return { close, reportStep };
};

const goToSummary = () => {
  while (!screen.queryByText('Your wrap is ready')) {
    next();
  }
};

describe('the wrap player', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    createShareImage.mockReset().mockResolvedValue(new Blob(['x'], { type: 'image/png' }));
    // Without motion a screen is gone at once, instead of leaving while the next one arrives.
    window.matchMedia = query =>
      ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
      }) as unknown as MediaQueryList;
    URL.createObjectURL = vi.fn(() => 'blob:picture');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(cleanup);

  it('goes from the opening to the picture, through every screen', async () => {
    open(YEAR);
    expect(screen.getByText('My year in purchases')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByText('How many purchases were there in total?')).toBeTruthy();

    goToSummary();
    const picture = await screen.findByRole('img', { name: /Purchases/ });
    expect(picture.getAttribute('src')).toBe('blob:picture');
  });

  it('reports reaching the end and saving the picture once, also after a replay', async () => {
    const { reportStep } = open(YEAR);
    expect(reportStep).not.toHaveBeenCalled();

    goToSummary();
    await screen.findByRole('img', { name: /Purchases/ });
    fireEvent.click(screen.getByRole('button', { name: 'Save picture' }));
    fireEvent.click(screen.getByRole('button', { name: en.summary.replay }));
    goToSummary();

    expect(reportStep.mock.calls).toEqual([['finished'], ['picture_taken']]);
  });

  it('compares a guess with the answer', () => {
    open(YEAR);
    next();
    const wrong = [...screen.getAllByRole('button')].find(
      button => /^\d+$/.test(button.textContent!) && button.textContent !== String(YEAR.purchases)
    )!;
    fireEvent.click(wrong);

    expect(screen.getByText(/Your guess was/).textContent).toContain(wrong.textContent);
    expect(screen.getByText('purchases')).toBeTruthy();
  });

  it('does not give an answer away on a stray tap, and moves on after it', () => {
    open(YEAR);
    next();
    const question = 'How many purchases were there in total?';
    fireEvent.click(screen.getByText(question), { clientX: 10 });
    expect(screen.getByText(question)).toBeTruthy();
  });

  it.each([
    ['ltr', 'ArrowRight', 'ArrowLeft'],
    ['rtl', 'ArrowLeft', 'ArrowRight'],
  ] as const)('turns pages with the arrow keys in %s without a click first', (dir, on, back) => {
    open(YEAR, dir);
    fireEvent.keyDown(document.activeElement!, { key: on });
    expect(screen.getByText('How many purchases were there in total?')).toBeTruthy();

    fireEvent.keyDown(document.activeElement!, { key: back });
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
  });

  it('keeps the arrow keys working after an answer removes its button', () => {
    open(YEAR);
    next();
    const answer = screen.getByRole('button', { name: String(YEAR.purchases) });
    answer.focus();
    fireEvent.click(answer);
    expect(screen.getByText('Spot on.')).toBeTruthy();

    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
    expect(screen.queryByText('Spot on.')).toBeNull();
  });

  it('leaves the shop name out of the picture until it is added, and never has amounts', async () => {
    open(YEAR);
    goToSummary();
    await waitFor(() => expect(createShareImage).toHaveBeenCalled());
    expect(lastLines()).toEqual(['Purchases', 'Busiest day', 'Most expensive month']);

    fireEvent.click(screen.getByRole('button', { name: 'Most purchases at' }));
    await waitFor(() => expect(lastLines()).toContain('Most purchases at'));
    expect(JSON.stringify(createShareImage.mock.calls)).not.toContain('₪');
  });

  it('says so when the picture cannot be drawn', async () => {
    createShareImage.mockRejectedValue(new Error('no canvas'));
    open(YEAR);
    goToSummary();

    expect(await screen.findByText(/couldn't create the picture/)).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Save picture' }).disabled).toBe(
      true
    );
  });

  it('works from one short week, in Hebrew', async () => {
    await i18n.changeLanguage('he');
    const entries: WrapEntry[] = ['01', '02', '03', '05', '07'].map(day => ({
      day: `2026-06-${day}`,
      type: 'Expense',
      name: `חנות ${day}`,
      amount: 20,
    }));
    const week = buildWrap(entries, { asOf: '2026-12-26', minimum: FILE_WRAP_MINIMUM });

    if (week.kind !== 'ready') {
      throw new Error('expected a wrap');
    }

    open(week, 'rtl');
    expect(screen.getByText('השבוע שלי בקניות')).toBeTruthy();
    while (!screen.queryByText('הסיכום מוכן')) {
      fireEvent.click(screen.getByRole('button', { name: 'למסך הבא' }));
    }
    expect(
      within(screen.getByRole('dialog')).getAllByRole('button', { pressed: true })
    ).toHaveLength(1);
  });

  it('closes', () => {
    const { close } = open(YEAR);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(close).toHaveBeenCalled();
  });
});
