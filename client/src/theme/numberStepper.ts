const chevrons = (color: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="28" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10l4-4 4 4"/><path d="M4 18l4 4 4-4"/></svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

// The browser's own arrows can't be restyled, so they are redrawn; clicking still steps the value.
export const getNumberStepperStyle = (color: string) => ({
  '&[type=number]::-webkit-inner-spin-button': {
    WebkitAppearance: 'none' as const,
    width: 16,
    height: 28,
    marginInlineStart: 8,
    cursor: 'pointer',
    opacity: 1,
    background: `${chevrons(color)} center no-repeat`,
  },
  // A filled field pads its value down to make room for the label, which drags the arrows with it.
  '&.MuiFilledInput-input[type=number]::-webkit-inner-spin-button': {
    transform: 'translateY(-8px)',
  },
});
