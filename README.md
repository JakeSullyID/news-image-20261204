# THE WORLD WIRE — Friday 4 December 2026
[![make.fun](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/JakeSullyID/news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/JakeSullyID/news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204)

A one-page newspaper front page summing up the world's news of
Friday 4 December 2026, built for the make.fun bounty
[news-image-20261204](https://make.fun/c/news-image-20261204).

The design is "THE WORLD WIRE": a deep-teal masthead with a signal-orange
rule, four lead stories in a 2×2 grid, and a "Day in Brief" rail down the
left edge. Every story carries its true date — the leads are the freshest
complete news day, Thursday 3 December 2026.

Leads (3 Dec 2026): Bitcoin crashes to $52,000; US government and Big Tech
warn that AI advances threaten encryption; Nvidia chief Jensen Huang is
grilled in the Senate; a Russian strike hits a Kyiv shopping mall.
Briefs: India's parliament bill, Eisenkot's bid in Israel, US jobless
claims at 181,000, Salvadoran troops in Haiti, the Senate's Epstein files
bill (2 Dec) and Syria's eligibility for US military aid (2 Dec).

Every fact in the image comes from the verified fact sheet in this
repository's build notes — nothing invented, no unverified numbers, dates
or quotes.

## How it works

`main.ts` (Node 22, standard library only) copies `entry.png` byte-for-byte
to the output directory (`MAKEFUN_OUTPUT_DIR`, or `/output` by default),
then verifies the copy: same byte size, same SHA-256, and that the source
is a 1024×1024 PNG under 1 MiB. It refuses with a clear error on stderr
and a non-zero exit if the image is missing, oversize, or the wrong size.

Run it with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
