# Sound

Path: `src/view/sound.js`

## Function

The sound effects of a fight. The Web Audio API makes each sound from oscillators and noise. The game has no
sound files. The numbers of each sound are in the table `SOUND` at the top of the file.

| Method | Sound |
| --- | --- |
| `press(side)` | A short low tone and a click. |
| `malfunction(side)` | A buzz that falls. |
| `stage(side, stage)` | Two short tones. A higher stage has a higher pitch. |
| `alarm(side)` | The dead hand: a high and a low tone in turn. |
| `blast(side)` | Noise through a filter that closes, and a low rumble. |

## Rules

- A browser permits sound only after an input of the user. `unlock()` makes the audio context at the first
  pointer or key input. Before that, each method does nothing.
- `setEnabled(enabled)`: the sound switch. The state is not stored between sessions.
- `setLayout("solo" | "split")`: in `split`, side 0 sounds from the left and side 1 from the right
  (`SOUND.PAN`). In `solo`, the tyrant is quieter than the own button (`SOUND.FAR`).
- `hold(held)`: suspends and resumes the audio context for the pause.

## Uses

The Web Audio API of the browser.

## Used by

`src/view/app.js` (owner, switch, pause), `src/view/matchView.js` (the sounds of the events).
