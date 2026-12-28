import AddIcon from '@mui/icons-material/Add';
import CallMadeIcon from '@mui/icons-material/CallMade';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DriveFileMoveOutlinedIcon from '@mui/icons-material/DriveFileMoveOutlined';
import SubdirectoryArrowLeftIcon from '@mui/icons-material/SubdirectoryArrowLeft';
import { ActionMenuItem } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { buildMoveExpensesUrl } from '@/constants/Routes';
import { useCategories } from '@/hooks/entities/useCategories';
import { OpenCategoryDialog } from '@/pages/Categories/categoryDialog';
import { CategoryMoves } from '@/pages/Categories/useCategoryMoves';
import { CategoryDto } from '@/types/Category';
import { canHoldSubs, isUmbrella, listPossibleUmbrellas } from '@/utils/entities/categoryTree';

interface CategoryMenuOptions {
  category: CategoryDto;
  openDialog: OpenCategoryDialog;
  moves: CategoryMoves;
  chooseUmbrella: () => void;
}

export const useCategoryMenuItems = ({
  category,
  openDialog,
  moves,
  chooseUmbrella,
}: CategoryMenuOptions): ActionMenuItem[] => {
  const { t } = useTranslation('categories');
  const navigate = useNavigate();
  const { categories } = useCategories();

  const remove = () => {
    if (isUmbrella(categories, category._id)) {
      openDialog({ kind: 'deleteUmbrella', category });
    } else if (category.parentId) {
      openDialog({ kind: 'deleteSub', category });
    } else {
      openDialog({ kind: 'deleteRegular', category });
    }
  };

  const optionalItems: (ActionMenuItem & { isShown: boolean })[] = [
    {
      isShown: listPossibleUmbrellas(categories, category).length > 0,
      label: t('actions.moveUnder'),
      icon: SubdirectoryArrowLeftIcon,
      onClick: chooseUmbrella,
    },
    {
      isShown: !!category.parentId,
      label: t('actions.takeOut'),
      icon: CallMadeIcon,
      onClick: () => moves.takeOut(category),
    },
    {
      isShown: canHoldSubs(category),
      label: t('actions.addSubs'),
      icon: AddIcon,
      onClick: () => openDialog({ kind: 'addSubs', category }),
    },
    {
      isShown: !!category.hasGeneralExpenses,
      label: t('actions.moveExpenses'),
      icon: DriveFileMoveOutlinedIcon,
      onClick: () => navigate(buildMoveExpensesUrl(category._id)),
    },
  ];

  return [
    ...optionalItems.filter(({ isShown }) => isShown).map(({ isShown: _isShown, ...item }) => item),
    {
      label: t('actions.delete'),
      icon: category.type === 'Expense' ? DeleteOutlineIcon : undefined,
      onClick: remove,
      color: 'error',
    },
  ];
};
