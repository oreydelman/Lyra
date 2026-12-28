import { createCanvas, loadImage } from '@napi-rs/canvas';
import { readFileSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

import { convertFile } from '../../src/services/attachments/convertFile';
import { MAX_PICTURE_BYTES, ReadableFile } from '../../src/services/attachments/readableFormat';

const SLOW = 30_000;

const open = (name: string) => readFileSync(path.join(__dirname, 'files', name));

const textOf = ({ parts }: ReadableFile) =>
  parts.map(part => (part.type === 'text' ? part.text : '')).join('');

const picturesOf = ({ parts }: ReadableFile) =>
  parts.flatMap(part => (part.type === 'image' ? [Buffer.from(part.data, 'base64')] : []));

// How dark a spot is, given as shares of the picture's width and height.
const isDarkAt = async (picture: Buffer, left: number, top: number) => {
  const image = await loadImage(picture);
  const canvas = createCanvas(image.width, image.height);
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0);
  const [red] = context.getImageData(
    Math.floor(image.width * left),
    Math.floor(image.height * top),
    1,
    1
  ).data;

  return red < 100;
};

const drawPhoto = (width: number, height: number) => {
  const canvas = createCanvas(width, height);
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#000';

  for (let top = 0; top < height; top += 80) {
    for (let left = 0; left < width; left += 60) {
      context.fillRect(left, top, 30, 40);
    }
  }

  return canvas.encode('jpeg', 95);
};

describe('reading a PDF', () => {
  it('keeps Hebrew in reading order and table cells apart', { timeout: SLOW }, async () => {
    const file = await convertFile(open('bill.pdf'), 'application/pdf');
    const text = textOf(file);

    expect(file.about).toMatchObject({ pageCount: 1, lastShownPage: 1, nextPage: undefined });
    expect(text).toContain('חשבון חשמל');
    expect(text).toContain('לתשלום עד 15.01.2027 סך הכל');
    expect(text).toMatch(/תשלום קבוע\s+1\s+15\.20/);
  });

  it('shows a scanned page as a picture', { timeout: SLOW }, async () => {
    const [picture, ...others] = picturesOf(await convertFile(open('scan.pdf'), 'application/pdf'));

    expect(others).toEqual([]);
    expect(picture.length).toBeLessThanOrEqual(MAX_PICTURE_BYTES);
    expect(await isDarkAt(picture, 0.5, 0.12)).toBe(true);
    expect(await isDarkAt(picture, 0.5, 0.8)).toBe(false);
  });

  it('says why a file cannot be read', { timeout: SLOW }, async () => {
    const bill = open('bill.pdf');

    await expect(convertFile(open('locked.pdf'), 'application/pdf')).rejects.toThrow(
      'This PDF is locked with a password.'
    );
    await expect(convertFile(bill.subarray(0, 900), 'application/pdf')).rejects.toThrow(
      'This PDF is damaged and could not be read.'
    );
    await expect(convertFile(bill, 'application/pdf', { first: 5, last: 6 })).rejects.toThrow(
      'This PDF has 1 pages.'
    );
  });
});

describe('reading a photo', () => {
  it('shrinks a large photo to what Claude can take', { timeout: SLOW }, async () => {
    const photo = await drawPhoto(3000, 4000);
    const pictures = picturesOf(await convertFile(photo, 'image/jpeg'));

    expect(photo.length).toBeGreaterThan(MAX_PICTURE_BYTES);
    expect(pictures).toHaveLength(1);
    expect(pictures[0].length).toBeLessThanOrEqual(MAX_PICTURE_BYTES);
  });

  it('turns a photo taken sideways upright', { timeout: SLOW }, async () => {
    const [picture] = picturesOf(await convertFile(open('sideways.jpg'), 'image/jpeg'));
    const { width, height } = await loadImage(picture);

    expect(height).toBeGreaterThan(width);
    expect(await isDarkAt(picture, 0.5, 0.12)).toBe(true);
    expect(await isDarkAt(picture, 0.5, 0.8)).toBe(false);
  });

  it('sends a long receipt as cuts from top to bottom', { timeout: SLOW }, async () => {
    const file = await convertFile(await drawPhoto(600, 4000), 'image/jpeg');
    const pictures = picturesOf(file);
    const total = pictures.reduce((sum, { length }) => sum + length, 0);

    expect(pictures.length).toBeGreaterThan(1);
    expect(file.about).toMatchObject({ picturesFromTopToBottom: pictures.length });
    expect(total).toBeLessThanOrEqual(MAX_PICTURE_BYTES);
  });

  it('refuses a picture that is damaged or far too large', { timeout: SLOW }, async () => {
    const huge = open('sideways.jpg');
    // The frame header holds the height, then the width.
    const frame = huge.indexOf(Buffer.from([0xff, 0xc0]));
    huge.writeUInt16BE(9000, frame + 5);
    huge.writeUInt16BE(9000, frame + 7);

    await expect(convertFile(huge, 'image/jpeg')).rejects.toThrow('too large');
    await expect(
      convertFile(
        Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(200_000)]),
        'image/jpeg'
      )
    ).rejects.toThrow('damaged');
  });
});
