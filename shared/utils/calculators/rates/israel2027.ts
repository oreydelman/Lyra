import { ISRAEL_TAX_RATES_2026 } from './israel2026';
import { IsraelTaxRates, RateSource } from './types';

const INDEXATION_FREEZE_SOURCE: RateSource = {
  field: 'incomeTaxBrackets',
  label: 'פקודת מס הכנסה, סעיפים 120ב ו 121: הסכומים מוקפאים עד סוף 2027 (ויקיטקסט)',
  url: 'https://he.wikisource.org/wiki/פקודת_מס_הכנסה',
  isOfficial: false,
};

// Section 120B(e) of the tax ordinance freezes the indexed amounts through 2027, so they are taken from
// 2026. Two things are not frozen and were still unpublished on verifiedOn: national insurance (threshold,
// ceiling and the order extending the 1.04% employee rate), so nationalInsurance.ratesYear stays 2026, and
// employerPensionTaxExemption, which follows the average wage.
export const ISRAEL_TAX_RATES_2027: IsraelTaxRates = {
  ...ISRAEL_TAX_RATES_2026,
  ratesYear: 2027,
  effectiveFrom: '2027-01-01',
  effectiveTo: '2027-12-31',
  verifiedOn: '2026-12-31',
  sources: [
    INDEXATION_FREEZE_SOURCE,
    ...ISRAEL_TAX_RATES_2026.sources.filter(source => source.field !== 'incomeTaxBrackets'),
  ],
};
