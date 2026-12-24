import { ReconcileFileKind, ReconcileFileRow, ReconcileParsedFile } from '@lyra/shared';
import { useRef, useState } from 'react';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE } from '@/pages/Import/constants/upload';

export type StatementProblem = 'noRows' | 'unreadable' | 'tooLarge' | 'unsupported';

export interface StatementFile {
  id: number;
  name: string;
  // Read from the file's columns, so card and bank files share one drop zone.
  kind?: ReconcileFileKind;
  rows?: ReconcileFileRow[];
  problem?: StatementProblem;
}

// A small file is read in a blink; keeping the reading state up this long shows that it happened.
const MIN_READING_MS = 700;

const waitAtLeastReadingTime = () =>
  new Promise<void>(resolve => setTimeout(resolve, MIN_READING_MS));

const findProblem = ({ name, size }: File): StatementProblem | undefined => {
  if (!ALLOWED_EXTENSIONS.some(extension => name.toLowerCase().endsWith(extension))) {
    return 'unsupported';
  }

  return size > MAX_FILE_SIZE ? 'tooLarge' : undefined;
};

const readStatement = async (accountId: string, file: File) => {
  const body = new FormData();
  body.append('file', file);
  const { data } = await api.post<ApiResponse<ReconcileParsedFile>>(
    API_ROUTES.RECONCILE_FILES(accountId),
    body
  );
  const { rows, kind, problem } = data.data;

  return problem ? { problem } : { rows, kind: kind ?? undefined };
};

export const useStatementFiles = (accountId: string) => {
  const [files, setFiles] = useState<StatementFile[]>([]);
  const nextId = useRef(0);

  const updateFile = (id: number, patch: Partial<StatementFile>) =>
    setFiles(current => current.map(file => (file.id === id ? { ...file, ...patch } : file)));

  const addFile = async (file: File) => {
    const id = nextId.current++;
    const problem = findProblem(file);

    setFiles(current => [...current, { id, name: file.name, problem }]);

    if (problem) {
      return;
    }

    const [result] = await Promise.all([
      readStatement(accountId, file).catch(() => ({ problem: 'unreadable' as const })),
      waitAtLeastReadingTime(),
    ]);

    updateFile(id, result);
  };

  const rowsOf = (kind: ReconcileFileKind) =>
    files.filter(file => file.kind === kind).flatMap(file => file.rows ?? []);

  return {
    files,
    addFiles: (added: File[]) => added.forEach(addFile),
    removeFile: (id: number) => setFiles(current => current.filter(file => file.id !== id)),
    clearFiles: () => setFiles([]),
    cardRows: rowsOf('card'),
    bankRows: rowsOf('bank'),
    isReading: files.some(file => !file.rows && !file.problem),
  };
};
