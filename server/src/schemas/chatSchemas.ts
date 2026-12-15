import { z } from 'zod';

const ChatHistoryEntrySchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().default(''),
});

export const SendChatMessageSchema = z.object({
  message: z.string().trim().min(1, 'Message is required'),
  conversationHistory: z.array(ChatHistoryEntrySchema).default([]),
  currentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'must be a YYYY-MM-DD date')
    .optional(),
  currentYear: z.number().int().optional(),
  currentMonth: z.number().int().min(0).max(11).optional(),
});

export type SendChatMessageDTO = z.infer<typeof SendChatMessageSchema>;
