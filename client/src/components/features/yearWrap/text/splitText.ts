export interface TextPiece {
  text: string;
  isFact: boolean;
}

export type TextWord = TextPiece[];

const FACT = /<b>(.*?)<\/b>/g;
const HEBREW = /[\u0590-\u05FF]/;
const HEBREW_LETTERS = /[\u05D0-\u05EA][\u0591-\u05C7]*|[^\u05D0-\u05EA]+/g;
const LETTERS = /\p{L}\p{M}*|\P{L}+/gu;

/** The same text without the marks around its facts. */
export const toPlainText = (text: string): string => text.replace(FACT, '$1');

/**
 * Cuts text into words, and each word into the pieces that move on their own. Pieces are separate
 * boxes, and boxes line up in the direction of the whole text, so anything written the other way
 * (a number or an English name in Hebrew) stays in one piece.
 */
export const splitText = (text: string, by: 'letter' | 'word'): TextWord[] => {
  const isHebrew = HEBREW.test(text);
  const letters = isHebrew ? HEBREW_LETTERS : LETTERS;

  return joinOtherDirection(markFacts(text), isHebrew).map(({ text: word, isFact }) =>
    (by === 'letter' && isHebrew === HEBREW.test(word)
      ? (word.match(letters) ?? [word])
      : [word]
    ).map(piece => ({ text: piece, isFact }))
  );
};

// A mark right after a fact joins it, because every word stands in a box of its own.
const markFacts = (text: string): TextPiece[] =>
  text
    .replace(/<\/b>([.,!?])/g, '$1</b>')
    .split(/(<b>.*?<\/b>)/)
    .flatMap(part =>
      toPlainText(part)
        .split(/\s+/)
        .filter(Boolean)
        .map(word => ({ text: word, isFact: part.startsWith('<b>') }))
    );

const joinOtherDirection = (words: TextPiece[], isHebrew: boolean): TextPiece[] =>
  words.reduce<TextPiece[]>((joined, word) => {
    const before = joined[joined.length - 1];
    const isOther = (piece: TextPiece) => HEBREW.test(piece.text) !== isHebrew;

    return before && isOther(before) && isOther(word) && before.isFact === word.isFact
      ? [...joined.slice(0, -1), { ...before, text: `${before.text} ${word.text}` }]
      : [...joined, word];
  }, []);
