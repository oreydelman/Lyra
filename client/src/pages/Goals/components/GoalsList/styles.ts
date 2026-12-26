export const GOAL_BAR_SIZE = { height: 8, borderRadius: 4 };

export const GOAL_IMPORTANCE_CHIP_STYLE = { height: 20, fontSize: 10 };

export const getEllipsisStyle = () => ({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const getGoalsGridStyle = () => ({
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
  gap: 2,
});
