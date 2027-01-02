const SENTENCE_END = '. ';

// Most messages are already two sentences: what happened, then what to do about it.
export const splitMessage = (message: string) => {
  const end = message.indexOf(SENTENCE_END);

  if (end < 0) {
    return { title: message.replace(/\.$/, ''), hint: undefined };
  }

  return { title: message.slice(0, end), hint: message.slice(end + SENTENCE_END.length) };
};
