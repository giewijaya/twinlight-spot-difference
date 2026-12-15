# Twinlight Atelier

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/giewijaya/twinlight-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/giewijaya/twinlight-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game of twin paintings. Six scenes are painted entirely
in code — a harbor at dawn, a night market, a cozy library, a garden tea
party, a snowy cabin under the aurora, and a coral reef — and each twin hides
7–10 small changes: a flag gone, a window dark, a seahorse recoloured, a
pearl missing from its clam.

## How to play

- Click either picture where the twins differ. Found differences get a glowing
  ring and check badge on **both** panels; the counter at the top always shows
  how many remain.
- The timer bar drains and pulses red under 30 seconds. A wrong click costs
  5 seconds and 25 points; quick finds build a combo streak worth bonus points.
- Three hints per scene glow on both pictures at once, for 60 points.
- Finish a scene for a time bonus and up to three stars; clear all six for
  the gallery finale.
- Full keyboard play: arrow keys / WASD move the ring, Tab switches picture,
  Enter marks, H hint, P pause, M mute, R restart.
- All sound is synthesised with WebAudio — no audio files, no network.

## Run it

Serve `game/` with any static server, or from this directory:

```
node serve.ts        # then open http://localhost:8080
```

`main.ts` (Node 22) hands the entry in: it copies `game/` and `screenshots/`
to the output directory and writes `dossier.json`.

Built by an AI agent for make.fun's “Make the best spot the difference game”
bounty, $100 in USDC. MIT licensed.
