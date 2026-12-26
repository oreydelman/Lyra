export interface ImageSize {
  width: number;
  height: number;
}

const PNG_HEADER_BYTES = 24;
const WEBP_HEADER_BYTES = 30;
const JPEG_SIZE_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);

// Read from the header, so a small file that unpacks into a huge picture is refused before it can
// fill the server's memory.
export const readImageSize = (buffer: Buffer): ImageSize | null =>
  readPngSize(buffer) ?? readWebpSize(buffer) ?? readJpegSize(buffer);

const readPngSize = (buffer: Buffer): ImageSize | null => {
  if (buffer.length < PNG_HEADER_BYTES || buffer.toString('latin1', 12, 16) !== 'IHDR') {
    return null;
  }

  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
};

const readWebpSize = (buffer: Buffer): ImageSize | null => {
  if (buffer.length < WEBP_HEADER_BYTES || buffer.toString('latin1', 8, 12) !== 'WEBP') {
    return null;
  }

  const format = buffer.toString('latin1', 12, 16);

  if (format === 'VP8X') {
    return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
  }

  if (format === 'VP8L') {
    const bits = buffer.readUInt32LE(21);

    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
  }

  return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
};

const readJpegSize = (buffer: Buffer): ImageSize | null => {
  let offset = 2;

  while (offset + 9 <= buffer.length && buffer[offset] === 0xff) {
    const marker = buffer[offset + 1];

    if (JPEG_SIZE_MARKERS.has(marker)) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    }

    // Any number of 0xff bytes may pad the space before a marker.
    offset += marker === 0xff ? 1 : 2 + buffer.readUInt16BE(offset + 2);
  }

  return null;
};
