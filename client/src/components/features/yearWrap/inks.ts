export interface NoteInk {
  paper: string;
  /** Text and numbers. */
  ink: string;
  /** The engraving, which drifts from one color to a second one as on a real note. */
  line: string;
  lineEnd: string;
}

// Banknotes are told apart by color, so every screen is printed as a different note.
export const NOTE_INKS = {
  violet: { paper: '#E4DCFB', ink: '#2F1B85', line: '#6C5CE7', lineEnd: '#C0489E' },
  green: { paper: '#D3EBDD', ink: '#0B4333', line: '#2B8A68', lineEnd: '#3B7FB5' },
  orange: { paper: '#FBDFC0', ink: '#6E2C05', line: '#CB6E22', lineEnd: '#C2405E' },
  blue: { paper: '#CFE2F8', ink: '#0F3067', line: '#3B74C6', lineEnd: '#7A55D6' },
  rose: { paper: '#F9D5DA', ink: '#6F112C', line: '#C94463', lineEnd: '#D07A24' },
} as const satisfies Record<string, NoteInk>;

export type NoteInkName = keyof typeof NOTE_INKS;
