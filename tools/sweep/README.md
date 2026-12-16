# Nightly sweep

One command that plays the game the way a tester would and writes a report.

```
NODE_PATH=/opt/npm-tools/node_modules node tools/sweep/sweep.js /tmp/uk-sweep
```

Options: `--quick` (shorter waits, 3-minute bot matches), `--skip=practice,perf,balance,watch` (leave parts out).

## What it does (about 35 minutes)

1. **Balance sim** (`tools/dps-sim.js`): every hero's weapon damage and healing per second on a dummy, compared to its role's median. Flags anything 30% over or 25% under its role.
2. **Practice sweep**: every mini game (26) started with bots, on a desktop and a phone screen. Moves the stick, presses buttons and arrows, takes a screenshot, ends the round, and screenshots the result box. Logs any page errors, games that didn't start, and menu buttons showing during a game.
3. **Performer sweep**: a real room on a local server, with a scripted host (Performer ON), you on stage, and two scripted players. Checks that the performer sees every game (Beat Battle: the amp ride) and the live board.
4. **Bot matches**: Beat Battle and Soccer Kart, hard bots, 8 minutes each. Wins by side, and hero win rates.

## Output

- `report.md`: summary, problems, the balance table, hero win rates, and each game's result box.
- `sheet-desktop.png`, `sheet-phone.png`, `sheet-perf.png`: contact sheets, one thumbnail per game. Look these over: the script can't tell that a screen looks wrong, only that it threw an error.
- `shots/`: the full-size screenshots. `data.json`: everything raw.

## What it can't check

How things feel (lag, controller timing, fun), the real Render server, real phones, sound.
