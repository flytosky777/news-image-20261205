[![news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/flytosky777/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/flytosky777/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205)

# The Daily Globe — 5 December 2026

A newspaper front page summing up Saturday 5 December 2026 in one image, for the [make.fun bounty news-image-20261205](https://make.fun/bounty/news-image-20261205).

Six stories, each checked against its original reporting before drawing:

1. **Fujian tunnel fire, 26 dead** — a truck caught fire late on Friday in the Jikeng Tunnel, trapping a bus and other vehicles in thick smoke (Reuters / Xinhua, via CCTV).
2. **Blast kills 5 at Russia's Sarov nuclear centre** — a powder charge detonated on Thursday at a non-nuclear site; officials say there was no radiation risk (Reuters / AP).
3. **F-16 down near the Strait of Hormuz, pilot rescued** — the jet went down on Friday; a drone boat picked up the pilot, who is in good condition; the cause is still unclear (AP / Reuters / CENTCOM).
4. **Bolton gets 6 months in jail** — the former national security adviser pleaded guilty in June to keeping classified notes and must also pay a $2.25m fine (AP / AFP).
5. **Papua unrest leaves 64 dead** — two days of violence left 69 hurt and more than 11,100 displaced, Indonesian police say (AP / AFP).
6. **Hostages seized at the Reko Diq mine** — militants attacked the Barrick copper-gold camp in Pakistan; about 30 are reported held, including at least two Australians, though reports differ on the number (Reuters / Australia DFAT).

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only, no network) draws the 1024×1024 front page from scratch — masthead, headlines, and all six illustrations are drawn in code with a hand-made 5×7 bitmap font — and writes it to `entry.png`. It is fully deterministic: two runs write byte-identical files.
