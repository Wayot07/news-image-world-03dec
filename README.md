# THE WORLD — 3 December 2026

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/Wayot07/news-image-world-03dec/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/Wayot07/news-image-world-03dec/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

A broadsheet front page that sums up the world's news of Thursday,
3 December 2026 in a single image: Trump demands a $1.5 trillion US
military budget, Rubio warns the Ukraine war could spread, November
becomes the first month past 2°C of warming, 41 elephants die of
thirst in Botswana, Assad aide Bassam Hassan is extradited to France,
Pantone's "Aqua Splash" show opens in Miami, Eisenkot's coalition
path narrows in Israel, and California sues Kalshi.

The image is drawn from scratch (Python PIL, no photos) and shipped
as `entry.png`. `main.ts` validates it (PNG magic, IHDR dimensions,
1 MiB cap) and copies it to `$MAKEFUN_OUTPUT_DIR/entry.png`.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Competition

https://make.fun/bounty/news-image-20261203

## License

MIT — see `LICENSE`.
