import { describe, expect, it } from 'vitest';

import { cleanCrashDescription, cleanCrashPage, crashPageOf, toCrashSubject } from '../crashReport';

describe('cleaning a crash page', () => {
  it('replaces ids with :id and drops the query', () => {
    expect(cleanCrashPage('/transactions/64b7f0c2a1b2c3d4e5f60718?month=2026-12')).toBe('/transactions/:id');
    expect(cleanCrashPage('/goals/42/edit')).toBe('/goals/:id/edit');
    expect(cleanCrashPage('/invite/3f2504e0-4f89-11d3-9a0c-0305e82c3301')).toBe('/invite/:id');
    expect(cleanCrashPage('/invite/aB3dE5fG7hJ9kL1mN3pQ5r')).toBe('/invite/:id');
  });

  it('keeps ordinary page names', () => {
    expect(cleanCrashPage('/category-trends')).toBe('/category-trends');
    expect(cleanCrashPage('/')).toBe('/');
  });
});

describe('cleaning a crash description', () => {
  it('removes numbers, emails and Hebrew text', () => {
    expect(cleanCrashDescription('TypeError: cannot read 1234 of dana@example.com in קניות סופר')).toBe(
      'TypeError: cannot read of in'
    );
  });

  it('cuts to 150 characters', () => {
    expect(cleanCrashDescription(`Error: ${'x'.repeat(300)}`)).toHaveLength(150);
  });
});

describe('the crash subject', () => {
  it('keeps the page first so crashes can be grouped by page', () => {
    const subject = toCrashSubject('/budgets/42', 'RangeError: bad | value 7');

    expect(subject).toBe('/budgets/:id | RangeError: bad value');
    expect(crashPageOf(subject)).toBe('/budgets/:id');
  });
});
