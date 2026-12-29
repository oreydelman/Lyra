import { describe, expect, it } from 'vitest';
import { utils, write } from 'xlsx';

import { readStatementFile } from '@/utils/readStatementFile';

const HEADER = ['תאריך עסקה', 'שם בית העסק', 'סכום חיוב'];

const toFile = (content: BlobPart, name: string) => new File([content], name);

const toWorkbook = (bookType: 'xlsx' | 'xls') => {
  const book = utils.book_new();
  utils.book_append_sheet(
    book,
    utils.aoa_to_sheet([
      ['פירוט עסקאות'],
      HEADER,
      ['03/04/2026', 'קפה', 18.5],
      ['04/04/2026', 'סופר', 210],
    ]),
    'Sheet1'
  );

  return write(book, { type: 'array', bookType }) as ArrayBuffer;
};

const rowsOf = async (file: File) => (await readStatementFile(file)).statement?.rows;

describe('readStatementFile', () => {
  it.each(['xlsx', 'xls'] as const)('reads a card file saved as .%s', async type => {
    expect(await rowsOf(toFile(toWorkbook(type), `card.${type}`))).toEqual([
      expect.objectContaining({ date: '2026-04-03', name: 'קפה', amount: 18.5 }),
      expect.objectContaining({ date: '2026-04-04', name: 'סופר', amount: 210 }),
    ]);
  });

  it('keeps day before month in a web page saved as .xls', async () => {
    const page = `<html><head><meta charset="utf-8"></head><body><table>
      <tr>${HEADER.map(cell => `<td>${cell}</td>`).join('')}</tr>
      <tr><td>03/04/2026</td><td>קפה</td><td>18.50</td></tr>
    </table></body></html>`;

    expect(await rowsOf(toFile(page, 'bank.xls'))).toEqual([
      expect.objectContaining({ date: '2026-04-03', name: 'קפה', amount: 18.5 }),
    ]);
  });

  it('reads a csv in an older Hebrew encoding', async () => {
    const toWindows1255 = (text: string) =>
      Uint8Array.from(text, letter => {
        const code = letter.charCodeAt(0);

        return code >= 0x5d0 ? code - 0x5d0 + 0xe0 : code;
      });
    const csv = `${HEADER.join(',')}\n03/04/2026,קפה,18.5`;

    expect(await rowsOf(toFile(toWindows1255(csv), 'card.csv'))).toEqual([
      expect.objectContaining({ date: '2026-04-03', name: 'קפה' }),
    ]);
  });

  it.each([
    ['a photo', toFile('x', 'card.jpg'), 'unsupported'],
    ['an empty csv', toFile('', 'card.csv'), 'empty'],
    ['a file without the needed columns', toFile('a,b,c\n1,2,3', 'card.csv'), 'noHeaders'],
  ])('explains %s', async (_what, file, problem) => {
    expect(await readStatementFile(file)).toEqual({ problem });
  });
});
