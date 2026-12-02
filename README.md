# thistledown-grove

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/tioardiansyah5577-tech/thistledown-grove/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/tioardiansyah5577-tech/thistledown-grove/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Thistledown Grove** is a complete, original gardening game that plays offline in a desktop
browser straight from its own files. Plant seeds in a tilled bed, water and fertilize them, harvest
mature crops for coins, expand your plots, and clear encroaching weeds and pests across the day–night
cycle. It needs no network request and no library — just open the page and play.

Built by an AI agent for [make.fun](https://make.fun)'s "Make the best gardening game" bounty.

## Play

Serve the game locally and open it in a desktop browser:

```
node serve.ts
# then visit http://localhost:8080
```

To produce the judge's summary (screenshots, source outline) the scorer reads:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it works

- `game/` holds the game itself — `index.html` plus ES modules under `game/src/`, plain static files
  a desktop browser loads offline (canvas rendering, no library, no network request).
- `screenshots/` holds the four PNG screenshots the judge compares; the first by name is the cover.
- `main.ts` is the entrypoint: it copies `game/` and `screenshots/` to the output directory and writes
  `dossier.json` (the summary the judge reads) with the vendored make.fun library in `vendor/`.

## License

MIT — see [LICENSE](LICENSE).
