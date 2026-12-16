import { describe, expect, it } from 'vitest';

import { buildSystemInstruction } from '../../src/services/chat/chatPrompt';

const promptFor = (currentYear: number, currentMonth: number) =>
  buildSystemInstruction({ currentDate: '2026-01-15', currentYear, currentMonth }, false);

describe('buildSystemInstruction dates', () => {
  it('moves "last month" to the previous year in January', () => {
    expect(promptFor(2026, 0)).toContain('"last month" = targetMonth: 11, targetYear: 2025');
  });

  it('moves "next month" to the next year in December', () => {
    expect(promptFor(2026, 11)).toContain('"next month" = targetMonth: 0, targetYear: 2027');
  });

  it('keeps the same year in the middle of the year', () => {
    const prompt = promptFor(2026, 5);

    expect(prompt).toContain('"last month" = targetMonth: 4, targetYear: 2026');
    expect(prompt).toContain('"next month" = targetMonth: 6, targetYear: 2026');
  });

  it('gives the budgets tool the same 0-11 month as the other tools', () => {
    expect(promptFor(2026, 0)).toContain('getBudgets: if no month/year specified, use current month (0) and current year (2026)');
  });

  it('marks the dates as unknown when the client sends none', () => {
    expect(buildSystemInstruction({}, false)).toContain(
      '"this month" = targetMonth: unknown, targetYear: unknown'
    );
  });
});
