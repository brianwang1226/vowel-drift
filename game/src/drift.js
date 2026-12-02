// Vowel Drift — the vowel cycle and the encode/decode at the game's heart.
// The cycle is A -> E -> I -> O -> U -> A. A drift of +1 slides every vowel
// one step forward; -1 slides it one step back. The shift is a bijection,
// so every drifted word decodes to exactly one real word.
import { VOWELS } from './config.js';

export function isVowel(letter) {
  return VOWELS.includes(letter);
}

// Slide one vowel by `drift` steps along the cycle (wraps around).
export function shiftVowel(letter, drift) {
  const index = VOWELS.indexOf(letter);
  if (index === -1) return letter;
  const next = (((index + drift) % VOWELS.length) + VOWELS.length) % VOWELS.length;
  return VOWELS[next];
}

// Encode: slide every vowel in `word` by `drift`. Consonants never move.
export function encodeWord(word, drift) {
  return word
    .split('')
    .map((letter) => shiftVowel(letter, drift))
    .join('');
}

// Decode: slide every vowel back by `drift`. encode then decode is identity.
export function decodeWord(word, drift) {
  return encodeWord(word, -drift);
}

// The drift dial: the five vowels in cycle order, with the step shown as an
// arrow from each vowel to where it slid. Returns [{from, to}] pairs.
export function driftPairs(drift) {
  return VOWELS.map((vowel) => ({ from: vowel, to: shiftVowel(vowel, drift) }));
}

// Format the drift for the screen, e.g. "+1" or "-2".
export function formatDrift(drift) {
  return drift > 0 ? `+${drift}` : `${drift}`;
}
