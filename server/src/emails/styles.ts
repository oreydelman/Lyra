export const COLORS = {
  background: '#ffffff',
  title: '#1f2236',
  body: '#4b5168',
  muted: '#5e6478',
  tint: '#f3f1fc',
  accentText: '#2c2168',
  accent: '#5b4bd6',
  divider: '#e6e7ee',
} as const;

const DARK_COLORS = {
  background: '#12161e',
  title: '#f4f5fa',
  body: '#c6cad6',
  muted: '#a3a8ba',
  tint: '#221d3d',
  accentText: '#ffffff',
  accent: '#b9aef9',
  divider: '#2b2f3b',
} as const;

export const FONT = 'font-family:Arial,Helvetica,sans-serif;';

const darkRules = (scope: string) =>
  [
    `${scope} .bg{background-color:${DARK_COLORS.background}!important}`,
    `${scope} .title{color:${DARK_COLORS.title}!important}`,
    `${scope} .body{color:${DARK_COLORS.body}!important}`,
    `${scope} .muted{color:${DARK_COLORS.muted}!important}`,
    `${scope} .tint{background-color:${DARK_COLORS.tint}!important}`,
    `${scope} .accent-text{color:${DARK_COLORS.accentText}!important}`,
    `${scope} .link{color:${DARK_COLORS.accent}!important}`,
    `${scope} .line{border-color:${DARK_COLORS.divider}!important}`,
  ].join('');

// `data-ogsc` is how Outlook.com marks the page when it recolors an email itself.
export const HEAD_STYLE = `:root{color-scheme:light dark;supported-color-schemes:light dark}@media (prefers-color-scheme:dark){${darkRules('')}}${darkRules('[data-ogsc]')}`;
