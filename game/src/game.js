// Vowel Drift — the state machine: screens, timer, scoring, input.
// The game is 10 words against a 120-second clock. Each word arrives with
// its vowels slid by that round's drift; typing the real word solves it.
import { CONFIG } from './config.js';
import { WORDS_BY_LENGTH } from './words.js';
import { decodeWord, encodeWord } from './drift.js';
import { makeRng, pick } from './rng.js';
import * as audio from './audio.js';
import * as render from './render.js';

export const SCREENS = { TITLE: 'title', PLAY: 'play', END: 'end' };

export function emptyState() {
  return {
    screen: SCREENS.TITLE,
    seed: 1,
    words: [],
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    timeLeftMs: CONFIG.startSeconds * 1000,
    guess: '',
    hinted: false,
    message: '',
    messageKind: '',
    flash: null,
    solved: 0,
    skipped: 0,
    guesses: 0,
    wrong: 0,
    paused: false,
    muted: false,
    endReason: null,
    lastTickSecond: null,
  };
}

// One entry in the words list: the real word, its drifted form, and the
// result once the player is done with it.
export function buildWords(rng) {
  const used = new Set();
  return CONFIG.rounds.map((round) => {
    const lengths = [];
    for (let len = round.minLen; len <= round.maxLen; len += 1) lengths.push(len);
    const length = lengths[Math.floor(rng() * lengths.length)];
    const pool = WORDS_BY_LENGTH[length].filter((word) => !used.has(word));
    const target = pick(rng, pool, null);
    used.add(target);
    return {
      target,
      drift: round.drift,
      drifted: encodeWord(target, round.drift),
      result: null,
      points: 0,
    };
  });
}

export function currentWord(state) {
  return state.words[state.index] ?? null;
}

let timerId = null;

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer(state, onTick) {
  stopTimer();
  timerId = setInterval(() => {
    if (state.paused || state.screen !== SCREENS.PLAY) return;
    state.timeLeftMs -= 100;
    const seconds = Math.ceil(state.timeLeftMs / 1000);
    if (seconds <= 10 && seconds !== state.lastTickSecond && seconds > 0) {
      state.lastTickSecond = seconds;
      audio.playTick();
    }
    if (state.timeLeftMs <= 0) {
      state.timeLeftMs = 0;
      endGame(state, 'time');
      return;
    }
    onTick();
  }, 100);
}

export function startGame(state, seed = 1) {
  const rng = makeRng(seed);
  const fresh = emptyState();
  fresh.seed = seed;
  fresh.words = buildWords(rng);
  fresh.screen = SCREENS.PLAY;
  fresh.message = 'Type the real word, then press Enter.';
  fresh.messageKind = 'info';
  Object.assign(state, fresh);
  audio.ensureAudio();
  render.showScreen(SCREENS.PLAY);
  render.renderAll(state);
  startTimer(state, () => render.renderHud(state));
}

export function togglePause(state) {
  if (state.screen !== SCREENS.PLAY) return;
  state.paused = !state.paused;
  state.message = state.paused
    ? 'Paused — press P to keep playing.'
    : 'Type the real word, then press Enter.';
  state.messageKind = 'info';
  render.renderAll(state);
}

export function toggleMute(state) {
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  render.renderHud(state);
}

export function typeLetter(state, letter) {
  if (state.screen !== SCREENS.PLAY || state.paused || state.flash) return;
  const word = currentWord(state);
  if (!word || state.guess.length >= word.target.length) return;
  state.guess += letter;
  audio.playKey();
  render.renderTiles(state);
}

export function backspace(state) {
  if (state.screen !== SCREENS.PLAY || state.paused || state.flash) return;
  state.guess = state.guess.slice(0, -1);
  render.renderTiles(state);
}

export function useHint(state) {
  if (state.screen !== SCREENS.PLAY || state.paused || state.flash) return;
  const word = currentWord(state);
  if (!word || state.hinted) return;
  state.hinted = true;
  state.message = `Hint: it starts with ${word.target[0]}. (−${CONFIG.hintCostPoints} points on this word)`;
  state.messageKind = 'info';
  render.renderMessage(state);
}

export function skipWord(state) {
  if (state.screen !== SCREENS.PLAY || state.paused || state.flash) return;
  const word = currentWord(state);
  if (!word) return;
  word.result = 'skipped';
  word.points = 0;
  state.skipped += 1;
  state.streak = 0;
  state.message = `Skipped — it was ${word.target}.`;
  state.messageKind = 'info';
  advance(state);
}

export function submitGuess(state) {
  if (state.screen !== SCREENS.PLAY || state.paused || state.flash) return;
  const word = currentWord(state);
  if (!word) return;
  if (state.guess.length < word.target.length) {
    state.message = `The word has ${word.target.length} letters — keep typing.`;
    state.messageKind = 'wrong';
    render.renderMessage(state);
    render.shakeGuess();
    return;
  }
  state.guesses += 1;
  if (state.guess === word.target) {
    solveWord(state, word);
  } else {
    state.wrong += 1;
    state.streak = 0;
    state.timeLeftMs = Math.max(0, state.timeLeftMs - CONFIG.wrongAnswerPenaltySeconds * 1000);
    state.message = `Not it — slide every vowel back by ${word.drift > 0 ? '+' : ''}${word.drift}. (−${CONFIG.wrongAnswerPenaltySeconds}s)`;
    state.messageKind = 'wrong';
    state.guess = '';
    audio.playWrong();
    render.renderAll(state);
    render.shakeGuess();
    if (state.timeLeftMs <= 0) endGame(state, 'time');
  }
}

function solveWord(state, word) {
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.solved += 1;
  const base = word.target.length * CONFIG.basePointsPerLetter;
  const streakBonus = (state.streak - 1) * CONFIG.streakBonusPerLevel;
  const points = Math.max(10, base + streakBonus - (state.hinted ? CONFIG.hintCostPoints : 0));
  word.result = 'solved';
  word.points = points;
  state.score += points;
  state.timeLeftMs = Math.min(
    CONFIG.startSeconds * 1000,
    state.timeLeftMs + CONFIG.bonusSecondsPerSolve * 1000,
  );
  state.flash = { text: `+${points}  ·  STREAK ×${state.streak}  ·  ${word.target}`, kind: 'good' };
  audio.playCorrect();
  render.renderAll(state);
  setTimeout(() => {
    state.flash = null;
    advance(state);
  }, 1400);
}

function advance(state) {
  state.guess = '';
  state.hinted = false;
  state.message = 'Type the real word, then press Enter.';
  state.messageKind = 'info';
  state.index += 1;
  if (state.index >= state.words.length) {
    endGame(state, 'done');
    return;
  }
  render.renderAll(state);
}

export function endGame(state, reason) {
  stopTimer();
  state.screen = SCREENS.END;
  state.endReason = reason;
  state.flash = null;
  audio.playWin();
  render.showScreen(SCREENS.END);
  render.renderAll(state);
}

export function accuracy(state) {
  if (state.guesses === 0) return 100;
  return Math.round(((state.guesses - state.wrong) / state.guesses) * 100);
}

// Decode check used by tests and by the shots stager: the drifted word
// always decodes back to the one real word.
export function checkRoundTrip(word, drift) {
  return decodeWord(encodeWord(word, drift), drift) === word;
}
