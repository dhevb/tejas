# IndexNow — BLOCKED (owner decision D9)

**Status: BLOCKED D9.** `scripts/indexnow-ping.ts` is intentionally **not** created in P4b.

## What stays as is

- `public/735cd8a735cd8a735cd8a735cd8a735cd.txt` is the live IndexNow key-verification file for `https://tejas.dhe.org.in`. **Do not delete or rename it.** Its content must equal the file name (without `.txt`).
- `scripts/post-launch.mjs` already holds the same key and has submitted URLs once (see `docs/POST_LAUNCH_REPORT.md`). It is unchanged.

## Why `scripts/indexnow-ping.ts` is blocked

D9 (owner): decide who may trigger IndexNow, which URL set is submitted, and whether it runs on deploy (CI) or only by hand. Until the owner answers, no new automation submits URLs.

## When D9 is decided

A script should:

1. Read the key from the existing `public/<key>.txt` file (do not duplicate it in a second place).
2. Submit only canonical URLs from `app/sitemap.ts`, never `/api/`, `/learn/` (except `/learn` and `/learn/register`), `/schools/register/review` or confirmation pages.
3. Support a `--dry-run` that prints the URL list and does not call the network.
4. Post to `https://api.indexnow.org/indexnow` (covers Bing/Yandex; Google does not use IndexNow).

Search-readiness context: see `TEJAS-P4B-SEARCH-READINESS-REPORT.md`.
