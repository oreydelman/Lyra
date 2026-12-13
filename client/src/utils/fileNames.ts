export const replaceExtension = (name: string, extension: string) =>
  `${name.replace(/\.[^.]+$/, '')}.${extension}`;
