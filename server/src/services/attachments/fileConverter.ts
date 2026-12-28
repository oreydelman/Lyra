import { ATTACHMENT_MAX_PER_TRANSACTION, AttachmentMimeType } from '@lyra/shared';
import { ChildProcess, fork } from 'child_process';
import os from 'os';
import path from 'path';

import { ApiError } from '../../errors/ApiError';
import { PageRange, ReadableFile } from './readableFormat';

export interface ConversionRequest {
  buffer: Buffer;
  mime: AttachmentMimeType;
  pages?: PageRange;
}

export interface ConversionAnswer {
  file?: ReadableFile;
  problem?: string;
}

// Claude gives up on a tool after 240 seconds.
const TIMEOUT_MS = 120_000;
// As many as one transaction can hold.
const MAX_WAITING = ATTACHMENT_MAX_PER_TRANSACTION;
const LOWER_PRIORITY = 10;
const COULD_NOT_OPEN = 'This file could not be opened.';

let waiting = 0;
let lastConversion: Promise<unknown> = Promise.resolve();

// Unpacking a large scan takes seconds and up to 250 MB. A process of its own keeps the app
// answering meanwhile, gives all of that memory back, and takes only itself down if a file breaks
// it. One at a time, because two would not fit in the server's memory.
export const convertInOwnProcess = async (request: ConversionRequest): Promise<ReadableFile> => {
  if (waiting >= MAX_WAITING) {
    throw ApiError.serviceUnavailable('Lyra is opening other files. Try again in a minute.');
  }

  waiting++;
  const conversion = lastConversion.then(() => convert(request));
  lastConversion = conversion.catch(() => undefined);

  try {
    return await conversion;
  } finally {
    waiting--;
  }
};

const convert = async (request: ConversionRequest): Promise<ReadableFile> => {
  const child = startConverter();

  try {
    const { file, problem } = await ask(child, request);

    if (!file) {
      throw ApiError.badRequest(problem ?? COULD_NOT_OPEN);
    }

    return file;
  } finally {
    child.kill('SIGKILL');
  }
};

const startConverter = () => {
  const extension = path.extname(__filename);
  const child = fork(path.join(__dirname, `fileConverterProcess${extension}`), {
    serialization: 'advanced',
    // Files come from users, so what reads them gets none of the server's secrets.
    env: { PATH: process.env.PATH, NODE_ENV: process.env.NODE_ENV },
    // Outside the build the server runs from its TypeScript files.
    execArgv: extension === '.ts' ? ['-r', 'ts-node/register/transpile-only'] : [],
  });

  child.once('spawn', () => lowerPriority(child));

  return child;
};

const lowerPriority = ({ pid }: ChildProcess) => {
  if (!pid) {
    return;
  }

  try {
    os.setPriority(pid, LOWER_PRIORITY);
  } catch {
    // The process already ended, which its exit handler reports.
  }
};

const ask = (child: ChildProcess, request: ConversionRequest) =>
  new Promise<ConversionAnswer>((resolve, reject) => {
    const fail = () => reject(ApiError.badRequest(COULD_NOT_OPEN));
    const timer = setTimeout(
      () => reject(ApiError.badRequest('This file took too long to open.')),
      TIMEOUT_MS
    );

    child.once('message', message => resolve(message as ConversionAnswer));
    child.once('error', fail);
    child.once('exit', () => {
      clearTimeout(timer);
      fail();
    });
    child.send(request, error => error && fail());
  });
