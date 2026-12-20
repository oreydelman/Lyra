import { ReconcileFileRow, ReconcileParsedFile } from '@lyra/shared';
import { useRef, useState } from 'react';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE } from '@/pages/Import/constants/upload';

export type StatementProblem =
  'bankStatement' | 'noRows' | 'unreadable' | 'tooLarge' | 'unsupported';

export interface StatementFile {
  id: number;
  name: string;
  rows?: ReconcileFileRow[];
  problem?: StatementProblem;
}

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
  const { rows, problem } = data.data;

  return problem ? { problem } : { rows };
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

    updateFile(
      id,
      await readStatement(accountId, file).catch(() => ({ problem: 'unreadable' as const }))
    );
  };

  return {
    files,
    addFiles: (added: File[]) => added.forEach(addFile),
    removeFile: (id: number) => setFiles(current => current.filter(file => file.id !== id)),
    clearFiles: () => setFiles([]),
    rows: files.flatMap(file => file.rows ?? []),
    isReading: files.some(file => !file.rows && !file.problem),
  };
};
