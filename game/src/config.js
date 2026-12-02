// Vowel Drift — every tuning number, colour and difficulty step in one place.
// The twist: each round's word has every vowel slid along A-E-I-O-U by a
// fixed step (the "drift"); the player slides them back by typing the word.
export const CONFIG = {
  wordsPerGame: 10,
  startSeconds: 120,
  bonusSecondsPerSolve: 4,
  wrongAnswerPenaltySeconds: 5,
  hintCostPoints: 15,
  maxHintsPerWord: 1,
  basePointsPerLetter: 10,
  timeBonusPerSecondLeft: 1,
  streakBonusPerLevel: 5,
  // Difficulty ramp, one entry per word index (0-based). drift is the vowel
  // shift applied to the target word; length is the target word length band.
  rounds: [
    { drift: 1, minLen: 4, maxLen: 5 },
    { drift: 1, minLen: 4, maxLen: 5 },
    { drift: 1, minLen: 5, maxLen: 5 },
    { drift: 2, minLen: 5, maxLen: 6 },
    { drift: 2, minLen: 5, maxLen: 6 },
    { drift: -1, minLen: 5, maxLen: 6 },
    { drift: 2, minLen: 6, maxLen: 7 },
    { drift: -1, minLen: 6, maxLen: 7 },
    { drift: 2, minLen: 6, maxLen: 8 },
    { drift: -2, minLen: 7, maxLen: 8 },
  ],
};

export const COLORS = {
  background: '#141a2e',
  panel: '#1f2745',
  panelEdge: '#333f6b',
  ink: '#f5eeda',
  muted: '#9aa5c8',
  vowel: '#f5a623',
  vowelInk: '#241a00',
  consonant: '#f5eeda',
  tileEdge: '#5a6694',
  correct: '#37c978',
  wrong: '#e5484d',
  accent: '#4cc9f0',
  gold: '#ffd166',
};

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];
