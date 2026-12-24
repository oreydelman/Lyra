import { alpha, SxProps, Theme } from '@mui/material';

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
  '& .MuiFilledInput-root': {
    backgroundColor: 'transparent',
    '&:hover': { backgroundColor: 'transparent' },
    '&.Mui-focused': { backgroundColor: 'transparent' },
    '&::before': { borderBottom: 'none' },
    '&::after': { borderBottom: 'none' },
  },
  ...getAmountHuggingStyle(amount),
});

export const getPerPaymentLabelStyle = (): SxProps<Theme> => ({
  position: 'absolute',
  insetInlineStart: 14,
  color: 'text.secondary',
  pointerEvents: 'none',
});

export const getRepeatButtonStyle = (isSelected: boolean): SxProps<Theme> => ({
  flex: 1,
  minWidth: 0,
  height: 48,
  gap: 1,
  borderRadius: '10px',
  border: '1px solid',
  borderColor: isSelected ? 'primary.main' : 'divider',
  bgcolor: theme => (isSelected ? alpha(theme.palette.primary.main, 0.14) : 'transparent'),
  color: isSelected ? 'primary.main' : 'text.primary',
  transition: 'background-color 200ms, border-color 200ms, color 200ms',
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
});

export const getRepeatBoxStyle = (): SxProps<Theme> => ({
  mt: 1.25,
  px: 1.75,
  py: 1.5,
  gap: 1.25,
  borderRadius: '12px',
  border: '1px solid',
  borderColor: 'divider',
  bgcolor: theme => alpha(theme.palette.primary.main, 0.05),
});

export const getCountControlStyle = (hasError: boolean): SxProps<Theme> => ({
  flexShrink: 0,
  height: 44,
  alignItems: 'center',
  borderRadius: '10px',
  border: '1px solid',
  borderColor: hasError ? 'error.main' : 'divider',
  bgcolor: 'background.paper',
});

export const getCountButtonStyle = (): SxProps<Theme> => ({
  width: 44,
  height: 42,
  color: 'primary.main',
});

export const getCountInputStyle = (): SxProps<Theme> => ({
  width: 44,
  '& input': { p: 0, textAlign: 'center', fontSize: '1.25rem', fontWeight: 700 },
});

export const getInstallmentSummaryStyle = (): SxProps<Theme> => ({
  flex: 1,
  minWidth: 0,
  borderColor: 'divider',
  borderStyle: 'solid',
  borderWidth: 0,
  borderTopWidth: { xs: 1, md: 0 },
  borderInlineStartWidth: { xs: 0, md: 1 },
  pt: { xs: 1.25, md: 0 },
  paddingInlineStart: { xs: 0, md: 2 },
});

export const getEndDateFieldStyle = (isOpen: boolean, hasError: boolean): SxProps<Theme> => ({
  width: '100%',
  height: 56,
  px: 1.5,
  gap: 1,
  justifyContent: 'space-between',
  textAlign: 'start',
  borderRadius: 2,
  border: '1px solid',
  borderColor: getEndDateBorderColor(isOpen, hasError),
  bgcolor: 'action.hover',
});

const getEndDateBorderColor = (isOpen: boolean, hasError: boolean) => {
  if (hasError) {
    return 'error.main';
  }

  return isOpen ? 'primary.main' : 'divider';
};
