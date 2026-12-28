export const isMobileDevice = (): boolean =>
  /Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

export const isIosDevice = (): boolean => /iphone|ipad|ipod/i.test(navigator.userAgent);

export const isAndroidDevice = (): boolean => /Android/i.test(navigator.userAgent);

export const isInAppBrowser = (): boolean => /FBAN|FBAV|Instagram/i.test(navigator.userAgent);

export const isRunningStandalone = (): boolean =>
  (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
  !!window.matchMedia?.('(display-mode: standalone)').matches;

// Android browsers can't show a PDF inside a page, so its first page is drawn instead.
export const isPdfShownAsFirstPage = (mime: string): boolean =>
  mime === 'application/pdf' && isAndroidDevice();
