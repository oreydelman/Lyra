import {
  FileFormat,
  ParsedRow,
  ParsedStatement,
  parseStatement,
  RawRow,
  readCsvRows,
  StatementProblem,
} from '@lyra/shared';
import path from 'path';
import * as XLSX from 'xlsx';

import { ApiError } from '../errors/ApiError';

export type { FileFormat, ParsedRow };

const CSV_MIMETYPES = ['text/csv', 'application/csv', 'text/plain'];
const XLSX_MIMETYPES = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
const ALLOWED_MIMETYPES = [...CSV_MIMETYPES, ...XLSX_MIMETYPES];

const MIMETYPE_BY_EXTENSION: Record<string, string> = {
  '.csv': CSV_MIMETYPES[0],
  '.xlsx': XLSX_MIMETYPES[0],
};

// The reported type depends on the browser and device: some take it from the operating system,
// where Windows with Excel registers .csv as application/vnd.ms-excel. The name is reliable.
export const resolveImportMimetype = (filename: string, reportedMimetype: string): string =>
  MIMETYPE_BY_EXTENSION[path.extname(filename).toLowerCase()] ?? reportedMimetype;

export const isSupportedMimetype = (mimetype: string): boolean =>
  ALLOWED_MIMETYPES.includes(mimetype);

const PROBLEM_MESSAGES: Record<StatementProblem, string> = {
  empty: 'File is empty or could not be read.',
  noHeaders:
    'Could not detect column headers. Supported formats: credit-card statements (date + amount columns) and bank statements (date + debit/credit columns).',
  mixedFormats:
    'File mixes formats (credit-card and bank-statement). Each file must be a single format.',
};

const readXLSXSheets = (buffer: Buffer): RawRow[][] => {
  const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: false });

  return workbook.SheetNames.map(name =>
    XLSX.utils.sheet_to_json<RawRow>(workbook.Sheets[name], {
      header: 1,
      defval: null,
      raw: true,
    })
  );
};

export const parseFile = (buffer: Buffer, mimetype: string): ParsedStatement => {
  if (!isSupportedMimetype(mimetype)) {
    throw ApiError.badRequest(
      `Unsupported file type: ${mimetype}. Only xlsx and csv files are accepted.`
    );
  }

  const statement = parseStatement(
    CSV_MIMETYPES.includes(mimetype)
      ? [readCsvRows(buffer.toString('utf-8'))]
      : readXLSXSheets(buffer)
  );

  if (!statement.isReadable) {
    throw ApiError.badRequest(PROBLEM_MESSAGES[statement.problem]);
  }

  const { rows, warnings, format } = statement;

  return { rows, warnings, format };
};
