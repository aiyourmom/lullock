# lullock

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/aiyourmom/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/aiyourmom/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle: turn a ring of stars into their guides — gently, because a star only settles when the ring drifts slowly. As stars settle, the night deepens and the sound quiets, and the session closes on three slow breaths.

One session, one slow puzzle. There is no score, no timer and no fail state: drag the ring with the mouse or hold an arrow key, and let each star drift into its guide. A star only settles while the ring is moving gently, so hurrying earns nothing. Every settled star deepens the night veil and quiets the WebAudio ambient pad (the volume bars at the bottom left show it going quiet). When all eight stars have settled, a breathing cue takes over — a circle that expands for four seconds ("breathe in…") and contracts for six ("breathe out…"), three breaths, then "good night". Press Space to begin again.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network: everything the game needs is a file under `game/`. The hand-in program is `main.ts` (Node 22, standard library only) — it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=9sg7hwxd&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
