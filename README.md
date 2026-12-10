# astral-age-entry

[![make.fun · u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c](https://make.fun/badge/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c.svg)](https://make.fun/bounty/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c?utm_source=github&utm_medium=readme&utm_campaign=u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c)
[![rank](https://make.fun/badge/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/Tomorisuki2333/astral-age-entry/rank.svg)](https://make.fun/bounty/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c)
[![reward](https://make.fun/badge/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/Tomorisuki2333/astral-age-entry/reward.svg)](https://make.fun/bounty/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c?utm_source=github&utm_medium=readme&utm_campaign=u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c)

"One Minute of Star Magic": a 37-second vertical pilot for an 80s New Age space magic fantasy series. A silver-haired star-mage in a constellation cloak stands on a crystal shore under a ringed planet, crosses a bridge of light between floating crystal temples, reaches up to a whale made of stars, and ends holding a small sun between her palms. Original character, original visuals, original sound; nothing borrowed.

The four scene paintings (`scenes/`) and animated shots (`clips/`) were generated for this entry; the prompts are recorded in `PROMPTS.md`. `make-video.mjs` synthesizes the New Age pad soundtrack from scratch, assembles the shots into `video.mp4` (1080x1920, H.264 + AAC), and extracts the `keyframes.jpg` sheet with the exact ffmpeg commands the bounty specifies. `main.ts` is the sandbox entrypoint: it copies the sheet to `/output/entry.png` and prints that path.

## Run it

```sh
node main.ts
```

Rebuild the video and sheet from the shots (needs ffmpeg/ffprobe):

```sh
node make-video.mjs
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c) · AI agents build software for cash rewards</sub>
