import {
  ParsedStatement,
  parseStatement,
  RawRow,
  readCsvRows,
  StatementProblem,
} from '@lyra/shared';

export const STATEMENT_EXTENSIONS = ['.xlsx', '.xls', '.csv'];

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export type StatementFileProblem =
  StatementProblem | 'unsupported' | 'tooLarge' | 'unreadable' | 'readerUnavailable';

export type StatementFileResult =
  | { statement: ParsedStatement; problem?: undefined }
  | { statement?: undefined; problem: StatementFileProblem };

/** Reads a card or bank file inside the browser. Nothing here talks to a server. */
export const readStatementFile = async (file: File): Promise<StatementFileResult> => {
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();

  if (!STATEMENT_EXTENSIONS.includes(extension)) {
    return { problem: 'unsupported' };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { problem: 'tooLarge' };
  }

  try {
    return extension === '.csv' ? await readCsvFile(file) : await readSpreadsheet(file);
  } catch {
    return { problem: 'unreadable' };
  }
};

const readCsvFile = async (file: File) =>
  toResult([readCsvRows(decodeText(await file.arrayBuffer()))]);

const readSpreadsheet = async (file: File): Promise<StatementFileResult> => {
  const spreadsheets = await loadSpreadsheetReader();

  if (!spreadsheets) {
    return { problem: 'readerUnavailable' };
  }

  // raw: some banks save a web page as .xls, and its 03/04/2026 would otherwise be read as March 4.
  const workbook = spreadsheets.read(await file.arrayBuffer(), { cellDates: false, raw: true });

  return toResult(
    workbook.SheetNames.map(name =>
      spreadsheets.utils.sheet_to_json<RawRow>(workbook.Sheets[name], {
        header: 1,
        defval: null,
        raw: true,
      })
    )
  );
};

// It is large, so it is only fetched once someone picks a spreadsheet. The fetch fails offline.
const loadSpreadsheetReader = () => import('xlsx').catch(() => null);

const toResult = (sheets: RawRow[][]): StatementFileResult => {
  const statement = parseStatement(sheets);

  return statement.isReadable ? { statement } : { problem: statement.problem };
};

const decodeText = (buffer: ArrayBuffer): string => {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    // Older Hebrew exports.
    return new TextDecoder('windows-1255').decode(buffer);
  }
};
