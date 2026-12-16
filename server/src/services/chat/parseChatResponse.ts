export interface ChatResponse {
  type: 'categories' | 'accounts' | 'text';
  text: string;
  toolsUsed?: string[];
  [key: string]: unknown;
}

const RESPONSE_TYPES = ['categories', 'accounts', 'text'];

export const parseChatResponse = (rawText: string): ChatResponse =>
  parseStructuredResponse(rawText) ?? {
    type: 'text',
    text: rawText || 'I could not process your request.',
  };

const parseStructuredResponse = (rawText: string): ChatResponse | null => {
  try {
    const parsed = JSON.parse(stripCodeFence(rawText));

    return RESPONSE_TYPES.includes(parsed.type) ? parsed : null;
  } catch {
    return null;
  }
};

const stripCodeFence = (text: string) =>
  text
    .replace(/^```(?:json)?\n?/, '')
    .replace(/\n?```$/, '')
    .trim();
