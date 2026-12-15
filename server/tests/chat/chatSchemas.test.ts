import { describe, expect, it } from 'vitest';

import { SendChatMessageSchema } from '../../src/schemas/chatSchemas';

describe('SendChatMessageSchema', () => {
  it('accepts what the app sends, including a reply that had no text', () => {
    const result = SendChatMessageSchema.parse({
      message: ' hi ',
      conversationHistory: [{ role: 'user', content: 'a' }, { role: 'assistant' }],
      currentDate: '2026-12-15',
      currentYear: 2026,
      currentMonth: 11,
    });

    expect(result.message).toBe('hi');
    expect(result.conversationHistory[1]).toEqual({ role: 'assistant', content: '' });
  });

  it.each([
    ['an empty message', { message: '  ' }],
    ['a missing message', {}],
    ['a month above 11', { message: 'hi', currentMonth: 12 }],
    ['an unknown role', { message: 'hi', conversationHistory: [{ role: 'system', content: 'x' }] }],
  ])('rejects %s', (_label, body) => {
    expect(SendChatMessageSchema.safeParse(body).success).toBe(false);
  });
});
