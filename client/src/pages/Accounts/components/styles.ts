export const getAccountsGridStyle = () => ({
  display: 'grid',
  gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 252px))' },
  justifyContent: 'center',
  gridAutoRows: '1fr',
  gap: { xs: 1.5, md: 2 },
});
