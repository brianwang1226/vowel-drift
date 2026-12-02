// Vowel Drift — boot: wire the buttons and the keyboard, then show the
// title screen (or stage a deterministic screenshot when ?shot= is given).
import * as audio from './audio.js';
import * as game from './game.js';
import * as render from './render.js';
import { stageShot } from './shots.js';

const state = game.emptyState();

// Exposed for debugging and for the automated play test: the live state.
window.__vowelDrift = state;

// A screenshot run stages its own fixed state and freezes the clock;
// a human player gets the title screen.
if (!stageShot(state)) {
  render.showScreen(game.SCREENS.TITLE);
  render.renderHud(state);
}

$('start-button').addEventListener('click', () => game.startGame(state, 20261202));
$('again-button').addEventListener('click', () => game.startGame(state, Date.now() % 100000));
$('btn-submit').addEventListener('click', () => game.submitGuess(state));
$('btn-hint').addEventListener('click', () => game.useHint(state));
$('btn-skip').addEventListener('click', () => game.skipWord(state));
$('hud-mute').addEventListener('click', () => game.toggleMute(state));

function $(id) {
  return document.getElementById(id);
}

// Keyboard: letters always type (P, S, H and M are letters first, so no
// single-letter shortcuts exist — a word like APRON must be typable).
// Enter submits, Backspace deletes, Escape pauses. Hint and Skip are
// mouse buttons; mute is a click on SOUND in the HUD.
window.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key;
  if (state.screen === game.SCREENS.TITLE) {
    if (key === 'Enter') {
      audio.ensureAudio();
      game.startGame(state, 20261202);
    }
    return;
  }
  if (state.screen === game.SCREENS.END) {
    if (key === 'r' || key === 'R') game.startGame(state, Date.now() % 100000);
    return;
  }
  if (key === 'Escape') {
    game.togglePause(state);
    return;
  }
  if (state.paused) return;
  if (/^[a-zA-Z]$/.test(key)) game.typeLetter(state, key.toUpperCase());
  else if (key === 'Backspace') game.backspace(state);
  else if (key === 'Enter') game.submitGuess(state);
});
