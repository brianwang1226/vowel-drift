# Vowel Drift — best-word-game-people-want-to-1f4a2f01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/brianwang1226/vowel-drift/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/brianwang1226/vowel-drift/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Every vowel slid one step. Slide them back.

Vowels drift along A &rarr; E &rarr; I &rarr; O &rarr; U &rarr; A and consonants
never move. The dial shows the drift; you type the real word. 10 words
against a 120-second clock, each solve adds 4 seconds, streaks pay, wrong
guesses cost 5 seconds. Entry for the [Build a Word Game People Want to
Play bounty on make.fun](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## Play

- `node serve.ts`, then open http://localhost:8080
- Type letters, Enter to submit, Esc to pause. Click HINT for the first
  letter, SKIP to pass a word, SOUND in the header to mute.
- The drift is a bijection, so every drifted word has exactly one real word
  behind it: PLENIT at drift +1 is PLANET, nothing else.

## Files

- `main.ts` — the hand-in program (Node 22, standard library only): copies
  `game/` and `screenshots/` to the output directory and writes
  `dossier.json` with the vendored make.fun library.
- `serve.ts` — a tiny static server for local play.
- `game/index.html` — the page; `game/src/` is the game, plain ES modules:
  - `config.js` — every tuning number, colour and difficulty step
  - `rng.js` — seeded randomness, so a screenshot run replays
  - `words.js` — the word lists, grouped by length
  - `drift.js` — the vowel cycle, encode/decode
  - `audio.js` — synthesised WebAudio sounds, no audio files
  - `render.js` — all DOM drawing: dial, tiles, HUD, title, results
  - `game.js` — the state machine, input, timer and scoring
  - `shots.js` — screenshot staging, deterministic
  - `main.js` — boot
- `screenshots/` — four real renders of the game's own code: title and
  how-to-play, a word mid-guess, a just-solved word, and the results screen.
