import { SxProps, Theme } from '@mui/material';

export const getToggleButtonGroupStyles = (
  selectedColor: string,
  selectedTypeIndex: number
): SxProps<Theme> => ({
  position: 'relative',
  display: 'inline-flex',
  alignSelf: 'center',
  width: 'fit-content',
  p: 0.5,
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 2,
  bgcolor: 'background.paper',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 4,
    left: 4,
    width: 'calc((100% - 8px) / 3)',
    height: 'calc(100% - 8px)',
    borderRadius: 1.5,
    bgcolor: `${selectedColor}1F`,
    border: '1px solid',
    borderColor: selectedColor,
    transform: `translateX(${Math.max(selectedTypeIndex, 0) * 100}%)`,
    transition: 'transform 220ms ease, background-color 220ms ease, border-color 220ms ease',
    zIndex: 0,
  },
});

export const getToggleButtonStyles = (isSelected: boolean, color: string): SxProps<Theme> => ({
  position: 'relative',
  zIndex: 1,
  minWidth: { xs: 80, sm: 118 },
  px: { xs: 1, sm: 2 },
  py: { xs: 0.5, sm: 0.75 },
  border: 0,
  textTransform: 'none',
  fontSize: { xs: '0.78rem', sm: '0.9rem' },
  fontWeight: 500,
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.75,
  color: isSelected ? color : 'text.secondary',
  transition: 'color 220ms ease',
  '&:hover': {
    bgcolor: 'transparent',
  },
  '&.Mui-selected, &.Mui-selected:hover': {
    bgcolor: 'transparent',
    color,
    fontWeight: 600,
  },
  '&:not(:first-of-type)': {
    ml: 0,
  },
});

export const getIconStyles = (): SxProps<Theme> => ({
  fontSize: 18,
});

// Digits are 1ch wide in this font; commas and the decimal point are much narrower.
const getAmountTextWidth = (amount: unknown) => {
  const shown = typeof amount === 'number' ? amount.toLocaleString('en-US') : '';
  const narrowCharacters = shown.replace(/\d/g, '').length;
  const digits = Math.max(shown.length - narrowCharacters, 1);

  return `${digits + narrowCharacters * 0.35 + 0.4}ch`;
};

// Millions and above (7+ whole digits) get a smaller font so the number still fits.
const getAmountFontSize = (amount: unknown) =>
  typeof amount === 'number' && Math.trunc(Math.abs(amount)).toString().length >= 7
    ? '2rem'
    : '2.5rem';

// The field fits the typed number, so the ₪ sits right beside it and the pair stays centered;
// the arrows keep to the far edge.
const getAmountHuggingStyle = (amount: unknown) => ({
  '& .MuiInputBase-root': { justifyContent: 'center', position: 'relative' },
  '& .MuiInputBase-input': {
    flex: '0 0 auto',
    width: getAmountTextWidth(amount),
    textAlign: 'center',
    fontWeight: 700,
    fontSize: getAmountFontSize(amount),
    lineHeight: 1.2,
    py: 1,
  },
  '& .MuiInputAdornment-positionStart': { color: 'text.secondary' },
  '& .MuiInputAdornment-positionEnd': { position: 'absolute', insetInlineEnd: 12 },
});

export const getAmountInputStyle = (amount: unknown): SxProps<Theme> => ({
  '& .MuiFilledInput-root': { height: '72px' },
  ...getAmountHuggingStyle(amount),
});

export const getMobileAmountInputStyle = (amount: unknown): SxProps<Theme> => ({
  '& .MuiFilledInput-root': {
    backgroundColor: 'transparent',
    '&:hover': { backgroundColor: 'transparent' },
    '&.Mui-focused': { backgroundColor: 'transparent' },
    '&::before': { borderBottom: 'none' },
    '&::after': { borderBottom: 'none' },
  },
  ...getAmountHuggingStyle(amount),
});
