const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta';

interface GeminiModel {
  name: string;
  supportedGenerationMethods: string[];
}

export const fetchAvailableModels = async () => {
  try {
    const { models } = (await fetchGemini('models')) as { models: GeminiModel[] };

    return {
      models: models.map(model => ({
        name: model.name.split('/')[1],
        supportedMethods: model.supportedGenerationMethods,
      })),
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Failed to fetch models' };
  }
};

export const fetchApiQuota = async () => {
  try {
    return await fetchGemini('quotas');
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Failed to fetch quota info',
      note: 'For detailed usage, visit: https://ai.google.dev/rate-limit',
    };
  }
};

const fetchGemini = async (resource: string): Promise<unknown> => {
  const response = await fetch(`${GEMINI_API_URL}/${resource}?key=${process.env.GEMINI_API_KEY}`);

  return response.json();
};
