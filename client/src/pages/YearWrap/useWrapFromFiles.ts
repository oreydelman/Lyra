import {
  buildWrap,
  FILE_WRAP_MINIMUM,
  ParsedStatement,
  PublicWrapStep,
  ReadyWrap,
  toWrapEntries,
  Wrap,
} from '@lyra/shared';
import { useState } from 'react';

import { getIsraelToday } from '@/utils/israelToday';
import { readStatementFile, StatementFileProblem } from '@/utils/readStatementFile';

export interface FileProblem {
  file: string;
  problem: StatementFileProblem;
}

/** Keeps the files of this visit in memory only: closing the page is what deletes them. */
export const useWrapFromFiles = (
  showWrap: (wrap: ReadyWrap) => void,
  countStep: (step: PublicWrapStep) => void
) => {
  const [statements, setStatements] = useState<ParsedStatement[]>([]);
  const [wrap, setWrap] = useState<Wrap | null>(null);
  const [problems, setProblems] = useState<FileProblem[]>([]);
  const [isReading, setIsReading] = useState(false);

  const addFiles = async (files: File[]) => {
    setIsReading(true);
    const results = await Promise.all(
      files.map(async file => ({ file: file.name, ...(await readStatementFile(file)) }))
    );
    const read = results.flatMap(({ statement }) => (statement ? [statement] : []));
    const failed = results.flatMap(({ file, problem }) => (problem ? [{ file, problem }] : []));

    if (read.length > 0) {
      const all = [...statements, ...read];
      const next = buildWrapFrom(all);
      setStatements(all);
      setWrap(next);

      if (next.kind !== 'ready') {
        countStep('file_too_small');
      }

      if (next.kind === 'ready' && failed.length === 0) {
        showWrap(next);
      }
    }

    if (failed.length > 0) {
      countStep('file_failed');
    }

    setProblems(failed);
    setIsReading(false);
  };

  const clear = () => {
    setStatements([]);
    setWrap(null);
    setProblems([]);
  };

  return { wrap, problems, isReading, addFiles, clear };
};

const buildWrapFrom = (statements: ParsedStatement[]): Wrap =>
  buildWrap(toWrapEntries(statements), { asOf: getIsraelToday(), minimum: FILE_WRAP_MINIMUM });
