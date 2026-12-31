import CheckIcon from '@mui/icons-material/Check';
import { IconButton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import ExpandPickerButton from '@/components/features/categories/ExpandPickerButton';
import { getSwatchStyle } from '@/components/features/categories/styles';
import { usePickerNames } from '@/hooks/common/usePickerNames';
import ColorGridPicker from '@/pages/Categories/components/CategoryForm/ColorGridPicker';
import { getContrastColor } from '@/utils/color';

interface QuickColorPickerProps {
  colors: readonly string[];
  selected: string;
  expanded: boolean;
  onSelect: (color: string) => void;
  onExpand: () => void;
}

const QuickColorPicker = ({
  colors,
  selected,
  expanded,
  onSelect,
  onExpand,
}: QuickColorPickerProps) => {
  const { getColorName } = usePickerNames();

  if (expanded) {
    return <ColorGridPicker value={selected} onChange={onSelect} />;
  }

  return (
    <Row spacing={1} justifyContent="flex-start" alignItems="center">
      {colors.map(color => {
        const isSelected = selected === color;

        return (
          <IconButton
            key={color}
            type="button"
            aria-label={getColorName(color)}
            onClick={() => onSelect(color)}
            sx={{
              ...getSwatchStyle(isSelected),
              backgroundColor: color,
              '&:hover': { backgroundColor: color, opacity: 0.9 },
            }}
          >
            {isSelected && (
              <CheckIcon sx={{ color: getContrastColor(color), fontSize: 18 }} />
            )}
          </IconButton>
        );
      })}
      <ExpandPickerButton onClick={onExpand} />
    </Row>
  );
};

export default QuickColorPicker;
