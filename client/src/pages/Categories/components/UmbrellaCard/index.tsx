import { Box } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { AddTile } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { OpenCategoryDialog } from '@/pages/Categories/categoryDialog';
import CategoryCard from '@/pages/Categories/components/CategoryCard';
import MovingTile from '@/pages/Categories/components/MovingTile';
import {
  CATEGORY_TILE_MIN_HEIGHT,
  getCategoryGridStyle,
  getUmbrellaCardStyle,
} from '@/pages/Categories/components/styles';
import { CategoryMoves } from '@/pages/Categories/useCategoryMoves';
import { CategoryDto } from '@/types/Category';

interface UmbrellaCardProps {
  umbrella: CategoryDto;
  subs: CategoryDto[];
  openDialog: OpenCategoryDialog;
  moves: CategoryMoves;
}

const UmbrellaCard = ({ umbrella, subs, openDialog, moves }: UmbrellaCardProps) => {
  const { t } = useTranslation('categories');

  return (
    <Column sx={getUmbrellaCardStyle()}>
      <MovingTile id={umbrella._id}>
        <CategoryCard category={umbrella} isFrameless openDialog={openDialog} moves={moves} />
      </MovingTile>
      <Box sx={getCategoryGridStyle()}>
        {subs.map(sub => (
          <MovingTile key={sub._id} id={sub._id}>
            <CategoryCard category={sub} openDialog={openDialog} moves={moves} />
          </MovingTile>
        ))}
        <AddTile
          variant="bar"
          label={t('actions.addSub')}
          onClick={() => openDialog({ kind: 'addSubs', category: umbrella })}
          sx={{ minHeight: CATEGORY_TILE_MIN_HEIGHT }}
        />
      </Box>
    </Column>
  );
};

export default UmbrellaCard;
