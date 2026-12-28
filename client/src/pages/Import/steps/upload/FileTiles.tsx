import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import { getFileTileStyle } from './styles';

interface FileTilesProps {
  isLifted?: boolean;
}

const FileTiles = ({ isLifted = false }: FileTilesProps) => (
  <Row dir="ltr" alignItems="center" aria-hidden pt={1}>
    <Column sx={getFileTileStyle(true, isLifted)}>
      <ArrowDownwardIcon fontSize="small" />
      <Typography variant="body2" color="text.primary">
        Excel
      </Typography>
    </Column>
    <Column sx={getFileTileStyle(false, isLifted)}>
      <Typography variant="body2">CSV</Typography>
    </Column>
  </Row>
);

export default FileTiles;
