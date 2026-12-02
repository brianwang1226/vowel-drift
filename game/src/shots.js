// Vowel Drift — deterministic screenshot staging. ?shot=start|play|correct|end
// with &seed= puts the game into a fixed, readable state and freezes the
// clock, so every screenshot run renders the same pixels. The shots are
// real renders of the game's own code, never edited or composited.
import { CONFIG } from './config.js';
import { buildWords, emptyState, SCREENS } from './game.js';
import { makeRng } from './rng.js';
import * as render from './render.js';

function baseState(seed) {
  const state = emptyState();
  state.seed = seed;
  state.words = buildWords(makeRng(seed));
  state.screen = SCREENS.PLAY;
  return state;
}

// Title screen: the cover. Nothing to stage beyond the title itself.
function stageStart(state) {
  state.screen = SCREENS.TITLE;
  render.showScreen(SCREENS.TITLE);
  render.renderHud(state);
}

// Mid-guess: word 4 of 10, drift +2, the drifted word on top and the first
// three letters of the real word already typed below it.
function stagePlay(state) {
  state.index = 3;
  state.score = 260;
  state.streak = 2;
  state.bestStreak = 2;
  state.timeLeftMs = 94 * 1000;
  state.guess = state.words[3].target.slice(0, 3);
  state.message = 'Type the real word, then press Enter.';
  state.messageKind = 'info';
  render.renderAll(state);
}

// Just solved: the green points banner over a decoded word, streak ×4.
function stageCorrect(state) {
  state.index = 3;
  state.score = 480;
  state.streak = 4;
  state.bestStreak = 4;
  state.solved = 4;
  state.timeLeftMs = 88 * 1000;
  state.guess = state.words[3].target;
  state.flash = {
    text: `+130  ·  STREAK ×4  ·  ${state.words[3].target}`,
    kind: 'good',
  };
  state.message = 'Solved! Next word coming up…';
  state.messageKind = 'good';
  render.renderAll(state);
}

// The end screen: 9 of 10 solved, best streak ×6, fixed stats and a full
// word table, as if a real game had just finished.
function stageEnd(state) {
  const points = [90, 80, 130, 150, 110, 140, 170, 160, 210, 0];
  state.words.forEach((word, i) => {
    word.result = i === 9 ? 'skipped' : 'solved';
    word.points = points[i];
  });
  state.index = 9;
  state.score = 1240;
  state.solved = 9;
  state.skipped = 1;
  state.bestStreak = 6;
  state.streak = 0;
  state.guesses = 10;
  state.wrong = 1;
  state.timeLeftMs = 0;
  state.screen = SCREENS.END;
  state.endReason = 'time';
  render.renderAll(state);
}

const STAGERS = { start: stageStart, play: stagePlay, correct: stageCorrect, end: stageEnd };

// Stage the requested shot, then tell the screenshot runner the page is
// ready. Returns the staged state (null when no ?shot= was given).
export function stageShot(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot || !STAGERS[shot]) return null;
  const seed = Number(params.get('seed') || '1');
  const staged = baseState(seed);
  Object.assign(state, staged);
  STAGERS[shot](state);
  window.__shotReady = true;
  return state;
}
