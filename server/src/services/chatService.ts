import {
  Content,
  FunctionCall,
  FunctionResponsePart,
  GenerateContentResult,
  GenerativeModel,
  GoogleGenerativeAI,
} from '@google/generative-ai';

import { ApiError } from '../errors/ApiError';
import { buildSystemInstruction, ChatDate } from './chat/chatPrompt';
import { getToolsForUser } from './chat/chatTools';
import { executeChatTool } from './chat/executeChatTool';
import { generateWithFallback, isQuotaError } from './chat/generateWithFallback';
import { parseChatResponse } from './chat/parseChatResponse';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error('GEMINI_API_KEY is not set in environment variables');
}

const genAI = new GoogleGenerativeAI(apiKey);

const MAX_TOOL_ROUNDS = 10;

interface ChatInput {
  userId: string;
  message: string;
  conversationHistory: Array<{ role: string; content: string }>;
  date: ChatDate;
  isAdmin: boolean;
}

interface ToolRunContext {
  userId: string;
  isAdmin: boolean;
  usedTools: Set<string>;
}

export const chat = async (input: ChatInput) => {
  try {
    const contents = buildContents(input);
    const usedTools = new Set<string>();

    const { response, modelUsed } = await generateWithFallback(async modelName => {
      const model = buildModel(modelName, input);
      const result = await generateWithTools(model, contents, { ...input, usedTools });

      return parseChatResponse(extractText(result));
    });

    if (input.isAdmin && usedTools.size > 0) {
      response.toolsUsed = Array.from(usedTools);
    }

    return { message: response.text, model: modelUsed, parsed: response };
  } catch (error) {
    throw toChatError(error);
  }
};

const buildContents = ({ conversationHistory, message }: ChatInput): Content[] => [
  ...conversationHistory.map(entry => ({
    role: entry.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: entry.content }],
  })),
  { role: 'user', parts: [{ text: message }] },
];

const buildModel = (modelName: string, { date, isAdmin }: ChatInput) =>
  genAI.getGenerativeModel({
    model: modelName,
    tools: getToolsForUser(isAdmin),
    systemInstruction: buildSystemInstruction(date, isAdmin),
  });

const generateWithTools = async (
  model: GenerativeModel,
  contents: Content[],
  context: ToolRunContext
): Promise<GenerateContentResult> => {
  let result = await model.generateContent({ contents });

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const parts = getParts(result);
    const calls = parts.flatMap(part => (part.functionCall ? [part.functionCall] : []));

    if (calls.length === 0) {
      break;
    }

    contents.push({ role: 'model', parts });
    contents.push({
      role: 'user',
      parts: await Promise.all(calls.map(call => runToolCall(call, context))),
    });

    result = await model.generateContent({ contents });
  }

  return result;
};

const runToolCall = async (
  { name, args }: FunctionCall,
  { userId, isAdmin, usedTools }: ToolRunContext
): Promise<FunctionResponsePart> => {
  usedTools.add(name);

  const toolResult = await executeChatTool({
    toolName: name,
    args: (args ?? {}) as Record<string, unknown>,
    userId,
    isAdmin,
  });
  // Gemini needs plain JSON, so ObjectIds and dates are turned into strings here.
  const plainResult = JSON.parse(JSON.stringify(toolResult));

  return {
    functionResponse: {
      name,
      response: Array.isArray(plainResult) ? { data: plainResult } : plainResult,
    },
  };
};

const getParts = (result: GenerateContentResult) =>
  result.response.candidates?.[0]?.content.parts ?? [];

const extractText = (result: GenerateContentResult) =>
  getParts(result)
    .map(part => part.text ?? '')
    .join('')
    .trim();

const toChatError = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error('Chat service error:', message);

  if (isQuotaError(message)) {
    return ApiError.tooManyRequests(
      'AI service quota exceeded on all available models. Please try again tomorrow.'
    );
  }

  if (message.includes('rate limit') || message.includes('Too Many Requests')) {
    return ApiError.tooManyRequests('Too many requests. Please wait a moment and try again.');
  }

  return ApiError.internal('Unable to process your request. Please try again.');
};
