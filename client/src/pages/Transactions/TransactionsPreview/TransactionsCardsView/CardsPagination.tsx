import { Box, Pagination, PaginationProps } from '@mui/material';

const CardsPagination = (props: PaginationProps) => (
  <Box display="flex" justifyContent="center" py={2} sx={{ flexShrink: 0 }}>
    <Pagination color="primary" shape="rounded" {...props} />
  </Box>
);

export default CardsPagination;
