import { describe, expect, it } from 'vitest';

import { parseChatResponse } from '../../src/services/chat/parseChatResponse';

const structured = { type: 'accounts', text: 'Your accounts', accounts: [] };

describe('parseChatResponse', () => {
  it.each([
    ['plain JSON', JSON.stringify(structured)],
    ['JSON in a code fence', `\`\`\`json\n${JSON.stringify(structured)}\n\`\`\``],
  ])('reads %s', (_label, rawText) => {
    expect(parseChatResponse(rawText)).toEqual(structured);
  });

  it.each(['Hello', '{"type":"other"}', 'null'])('treats %s as plain text', rawText => {
    expect(parseChatResponse(rawText)).toEqual({ type: 'text', text: rawText });
  });

  it('explains an empty answer', () => {
    expect(parseChatResponse('').text).toBe('I could not process your request.');
  });
});
