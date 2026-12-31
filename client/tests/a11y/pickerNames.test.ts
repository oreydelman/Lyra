import { PRESET_COLORS } from '@lyra/shared';
import { describe, expect, it } from 'vitest';

import { bankAccountIcons } from '@/constants/BankAccountIcons';
import { categoryIcons } from '@/constants/CategoryIcons';
import { householdIcons } from '@/constants/HouseholdIcons';
import en from '@/locales/en/a11y.json';
import he from '@/locales/he/a11y.json';

const offeredIcons = [...categoryIcons, ...householdIcons, ...bankAccountIcons];

describe.each([
  ['Hebrew', he],
  ['English', en],
])('picker names in %s', (_, labels) => {
  it('names every icon a picker offers', () => {
    const unnamed = offeredIcons.filter(icon => !(icon in labels.icons));

    expect(unnamed).toEqual([]);
  });

  it('names every preset color', () => {
    const unnamed = PRESET_COLORS.filter(color => !(color.replace('#', '') in labels.colors));

    expect(unnamed).toEqual([]);
  });

  it('gives no two icons the same name', () => {
    const names = Object.values(labels.icons);

    expect(new Set(names).size).toBe(names.length);
  });
});
