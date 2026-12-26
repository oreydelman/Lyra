const PAGE_PADDING = { xs: 1.5, sm: 2 };
const CARD_PADDING_Y = { xs: 2.5, sm: 4 };

export const getConsentPageStyle = () => ({
  p: PAGE_PADDING,
  // ScrollableColumn sets its own end padding, which would push the card off centre.
  pr: PAGE_PADDING,
});

export const getConsentCardContentStyle = () => ({
  px: { xs: 2.5, sm: 4 },
  py: CARD_PADDING_Y,
  '&:last-child': { pb: CARD_PADDING_Y },
});

export const getScopeGridStyle = () => ({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 0.5,
  m: 0,
  paddingInlineStart: 2.5,
});
