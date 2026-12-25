import { describe, expect, it } from 'vitest';

import { ApiError } from '../../src/errors/ApiError';
import { parseFile } from '../../src/utils/fileParser';

const csv = (...lines: string[]) => Buffer.from(lines.join('\n'), 'utf-8');
const parse = (...lines: string[]) => parseFile(csv(...lines), 'text/csv');

describe('parseFile: credit-card statements', () => {
  it('reads Hebrew headers, dd/mm/yyyy dates and card digits', () => {
    const result = parse(
      'תאריך עסקה,שם בית עסק,סכום חיוב,4 ספרות אחרונות',
      '03/11/2026,סופר פארם,120.50,1234',
      '04/11/2026,קפה גרג,32,1234'
    );

    expect(result.format).toBe('credit-card');
    expect(result.rows).toEqual([
      { date: '2026-11-03', name: 'סופר פארם', amount: 120.5, card: '1234' },
      { date: '2026-11-04', name: 'קפה גרג', amount: 32, card: '1234' },
    ]);
  });

  it('reads English headers with ISO dates', () => {
    const result = parse('Date,Description,Amount', '2026-11-03,Coffee,12.30');

    expect(result.rows).toEqual([{ date: '2026-11-03', name: 'Coffee', amount: 12.3, card: null }]);
  });

  it('finds the header below a preamble of title rows', () => {
    const result = parse(
      'דוח עסקאות,,',
      'כרטיס אשראי ויזה,,',
      'תאריך,תיאור,סכום',
      '01.11.2026,Bakery,18'
    );

    expect(result.rows).toHaveLength(1);
  });

  it.each([
    ['03/11/2026', '2026-11-03'],
    ['3.11.2026', '2026-11-03'],
    ['03-11-2026', '2026-11-03'],
    ['03/11/26', '2026-11-03'],
    ['2026-11-03', '2026-11-03'],
    ['29/02/2028', '2028-02-29'],
  ])('accepts the date %s', (raw, expected) => {
    expect(parse('Date,Description,Amount', `${raw},X,1`).rows[0].date).toBe(expected);
  });

  it('strips currency symbols and thousands separators from amounts', () => {
    const result = parse('Date,Description,Amount', '01/11/2026,Rent,"₪ 1,234.50"');

    expect(result.rows[0].amount).toBe(1234.5);
  });

  it('keeps refunds as negative amounts', () => {
    expect(parse('Date,Description,Amount', '01/11/2026,Refund,-45.90').rows[0].amount).toBe(-45.9);
  });

  it('handles quoted names with commas and doubled quotes', () => {
    const result = parse('Date,Description,Amount', '01/11/2026,"Cafe ""Roma"", Tel Aviv",20');

    expect(result.rows[0].name).toBe('Cafe "Roma", Tel Aviv');
  });

  it('copes with Windows line endings and a UTF-8 file', () => {
    const buffer = Buffer.from('Date,Description,Amount\r\n01/11/2026,שוק,9\r\n', 'utf-8');

    expect(parseFile(buffer, 'text/csv').rows).toEqual([
      { date: '2026-11-01', name: 'שוק', amount: 9, card: null },
    ]);
  });

  it('reads a file whose columns are separated by tabs, with commas inside the amounts', () => {
    const result = parse(
      'תאריך עסקה\tשם בית עסק\tסכום חיוב',
      '03/11/2026\tסופר פארם, תל אביב\t1,120.50',
      '04/11/2026\tקפה גרג\t32'
    );

    expect(result.rows).toEqual([
      { date: '2026-11-03', name: 'סופר פארם, תל אביב', amount: 1120.5, card: null },
      { date: '2026-11-04', name: 'קפה גרג', amount: 32, card: null },
    ]);
  });

  it('keeps reading commas when a merchant name holds a tab', () => {
    const result = parse('Date,Description,Amount', '01/11/2026,Big\tShop,10');

    expect(result.rows).toHaveLength(1);
  });

  it('skips total rows and blank lines', () => {
    const result = parse('Date,Description,Amount', '01/11/2026,A,10', '', 'סה"כ,,10');

    expect(result.rows).toHaveLength(1);
  });
});

describe('parseFile: malformed input', () => {
  it('drops a row with a bad date and reports it as a warning, keeping the good rows', () => {
    const result = parse('Date,Description,Amount', '01/11/2026,Good,10', 'tomorrow,Bad date,5');

    expect(result.rows).toHaveLength(1);
    expect(result.warnings).toContain('Could not parse 1 row(s).');
  });

  it('drops a row with a non-numeric amount', () => {
    const result = parse('Date,Description,Amount', '01/11/2026,Good,10', '02/11/2026,Bad,abc');

    expect(result.rows.map(r => r.name)).toEqual(['Good']);
    expect(result.warnings).toContain('Could not parse 1 row(s).');
  });

  it('rejects an impossible calendar date instead of shifting it', () => {
    const result = parse('Date,Description,Amount', '31/02/2026,X,1');

    expect(result.rows).toEqual([]);
    expect(result.warnings).toContain('Could not parse 1 row(s).');
  });

  it('rejects a file with no recognisable header with a 400', () => {
    expect(() => parse('foo,bar,baz', '1,2,3')).toThrow(ApiError);

    try {
      parse('foo,bar,baz', '1,2,3');
    } catch (err) {
      expect((err as ApiError).statusCode).toBe(400);
    }
  });

  it('rejects an empty file with a 400', () => {
    expect(() => parseFile(Buffer.from(''), 'text/csv')).toThrow(/empty/i);
  });

  it('rejects an unsupported mime type with a 400', () => {
    try {
      parseFile(csv('a'), 'application/pdf');
      expect.unreachable();
    } catch (err) {
      expect((err as ApiError).statusCode).toBe(400);
    }
  });

  it('returns no rows, not an error, when only the header is present', () => {
    expect(parse('Date,Description,Amount').rows).toEqual([]);
  });

  it('warns when the name column is missing', () => {
    const result = parse('Date,Amount,Foo', '01/11/2026,10,x');

    expect(result.warnings.join(' ')).toMatch(/Name\/description column not found/);
  });
});

describe('parseFile: bank statements', () => {
  it('turns debits into positive expenses and credits into negative (refund/income) amounts', () => {
    const result = parse(
      'תאריך,תיאור,חובה,זכות',
      '01/11/2026,שכר דירה,3500,',
      '02/11/2026,משכורת,,12000'
    );

    expect(result.format).toBe('bank-statement');
    expect(result.rows.map(r => r.amount)).toEqual([3500, -12000]);
  });

  it('drops a row that has both a debit and a credit', () => {
    const result = parse('Date,Description,Debit,Credit', '01/11/2026,Odd,10,10');

    expect(result.rows).toEqual([]);
    expect(result.warnings).toContain('Could not parse 1 row(s).');
  });
});

describe('parseFile: installment notes', () => {
  it('flags a row noted as an installment, but not a merchant named that way', () => {
    const { rows } = parse(
      'תאריך עסקה,שם בית עסק,סכום חיוב,הערות',
      '03/11/2026,חנות,100,תשלום 2 מתוך 6',
      '04/11/2026,חברת תשלומים,50,'
    );

    expect(rows.map(row => !!row.isInstallment)).toEqual([true, false]);
  });
});
