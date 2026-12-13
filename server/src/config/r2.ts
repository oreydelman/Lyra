import { S3Client } from '@aws-sdk/client-s3';

export interface R2Config {
  client: S3Client;
  bucket: string;
}

let cachedConfig: R2Config | null = null;

// Read lazily so scripts and tests can load environment variables after importing this module.
export const getR2Config = (): R2Config | null => {
  const { R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;

  if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) {
    return null;
  }

  cachedConfig ??= {
    bucket: R2_BUCKET,
    client: new S3Client({
      region: 'auto',
      endpoint: R2_ENDPOINT,
      credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    }),
  };

  return cachedConfig;
};

export const requireR2Config = (): R2Config => {
  const config = getR2Config();

  if (!config) {
    throw new Error('R2 storage is not configured (R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET).');
  }

  return config;
};
