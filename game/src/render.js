// Vowel Drift — all DOM drawing: the HUD, the drift dial, the word tiles,
// the message line, the solve flash and the results table. The game state
// lives in game.js; this file only turns it into pixels.
import { VOWELS } from './config.js';
import { driftPairs, formatDrift, isVowel } from './drift.js';
import { SCREENS, accuracy, currentWord } from './game.js';

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  $('screen-title').classList.toggle('hidden', name !== SCREENS.TITLE);
  $('screen-play').classList.toggle('hidden', name !== SCREENS.PLAY);
  $('screen-end').classList.toggle('hidden', name !== SCREENS.END);
}

export function renderAll(state) {
  showScreen(state.screen);
  renderHud(state);
  if (state.screen === SCREENS.PLAY) {
    renderDial(state);
    renderTiles(state);
    renderMessage(state);
    renderFlash(state);
  }
  if (state.screen === SCREENS.END) renderResults(state);
}

export function renderHud(state) {
  $('hud-score').textContent = String(state.score);
  $('hud-streak').textContent = `×${state.streak}`;
  $('hud-word').textContent = state.words.length
    ? `${Math.min(state.index + 1, state.words.length)}/${state.words.length}`
    : `1/10`;
  const seconds = Math.max(0, Math.ceil(state.timeLeftMs / 1000));
  const timeEl = $('hud-time');
  timeEl.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  timeEl.classList.toggle('low', seconds <= 10 && state.screen === SCREENS.PLAY);
  $('hud-mute').textContent = state.muted ? 'OFF' : 'ON';
}

// The dial: five "from → to" pairs for the current drift, e.g. A→E, E→I,
// I→O, O→U, U→A for a drift of +1. One glance tells the player the rule.
export function renderDial(state) {
  const word = currentWord(state);
  const drift = word ? word.drift : 1;
  $('dial-value').textContent = formatDrift(drift);
  const row = $('dial-row');
  row.textContent = '';
  for (const pair of driftPairs(drift)) {
    const from = document.createElement('span');
    from.className = 'dial-step from';
    from.textContent = pair.from;
    const arrow = document.createElement('span');
    arrow.className = 'dial-arrow';
    arrow.textContent = '→';
    const to = document.createElement('span');
    to.className = 'dial-step to';
    to.textContent = pair.to;
    row.append(from, arrow, to);
    const gap = document.createElement('span');
    gap.style.width = '14px';
    row.append(gap);
  }
  row.lastChild.remove();
}

function tile(letter, classes) {
  const el = document.createElement('span');
  el.className = `tile ${classes}`;
  el.textContent = letter;
  return el;
}

// The drifted word on top (vowels amber, consonants cream), the player's
// guess beneath it (typed letters cyan, empty slots dashed).
export function renderTiles(state) {
  const word = currentWord(state);
  const drifted = $('drifted');
  const guess = $('guess');
  drifted.textContent = '';
  guess.textContent = '';
  if (!word) return;
  for (const letter of word.drifted) {
    drifted.append(tile(letter, isVowel(letter) ? 'vowel' : ''));
  }
  for (let i = 0; i < word.target.length; i += 1) {
    if (i < state.guess.length) guess.append(tile(state.guess[i], 'filled'));
    else guess.append(tile('', 'empty'));
  }
}

export function renderMessage(state) {
  const el = $('message');
  el.textContent = state.message;
  el.className = `message ${state.messageKind || 'info'}`;
}

export function renderFlash(state) {
  const el = $('flash');
  if (state.flash) {
    el.textContent = state.flash.text;
    el.classList.remove('hidden');
  } else {
    el.classList.add('hidden');
  }
}

export function shakeGuess() {
  const el = $('guess');
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

export function renderResults(state) {
  $('end-title').textContent =
    state.endReason === 'done' ? 'ALL 10 WORDS SOLVED!' : "TIME'S UP!";
  $('end-score').textContent = String(state.score);
  $('stat-solved').textContent = `${state.solved}/${state.words.length}`;
  $('stat-streak').textContent = `×${state.bestStreak}`;
  $('stat-accuracy').textContent = `${accuracy(state)}%`;
  const body = $('results-body');
  body.textContent = '';
  state.words.forEach((word, i) => {
    const row = document.createElement('tr');
    const cells = [
      String(i + 1),
      word.drifted,
      word.target,
      formatDrift(word.drift),
      word.result === 'solved' ? 'SOLVED' : word.result === 'skipped' ? 'SKIPPED' : '—',
      String(word.points),
    ];
    cells.forEach((text, j) => {
      const cell = document.createElement('td');
      cell.textContent = text;
      if (j === 4) cell.className = word.result === 'solved' ? 'solved' : 'skipped';
      row.append(cell);
    });
    body.append(row);
  });
}

// The vowel cycle, for the title screen's reference line (kept in code so
// the dial and the docs can never disagree).
export function cycleText() {
  return [...VOWELS, VOWELS[0]].join(' → ');
}
