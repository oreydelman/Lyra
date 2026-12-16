const MODEL_FALLBACK_CHAIN = [
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-2.5-pro',
];

export const isQuotaError = (message: string) =>
  message.includes('429') ||
  message.includes('quota') ||
  message.includes('Quota exceeded') ||
  message.includes('RESOURCE_EXHAUSTED');

export const generateWithFallback = async <T>(
  generate: (modelName: string) => Promise<T>
): Promise<{ response: T; modelUsed: string }> => {
  let lastError: unknown;

  for (const modelName of MODEL_FALLBACK_CHAIN) {
    try {
      return { response: await generate(modelName), modelUsed: modelName };
    } catch (error) {
      if (!isQuotaError(error instanceof Error ? error.message : String(error))) {
        throw error;
      }

      console.warn(`Model ${modelName} quota exceeded, trying next model...`);
      lastError = error;
    }
  }

  throw lastError;
};
