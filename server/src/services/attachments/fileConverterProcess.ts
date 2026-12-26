import { ApiError } from '../../errors/ApiError';
import { convertFile } from './convertFile';
import { ConversionAnswer, ConversionRequest } from './fileConverter';

const answer = async ({ buffer, mime, pages }: ConversionRequest): Promise<ConversionAnswer> => {
  try {
    return { file: await convertFile(buffer, mime, pages) };
  } catch (error) {
    return { problem: error instanceof ApiError ? error.message : undefined };
  }
};

process.once('message', (request: ConversionRequest) => {
  void answer(request).then(result => process.send?.(result, () => process.exit(0)));
});
