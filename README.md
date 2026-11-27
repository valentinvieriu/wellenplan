# EiBi Explorer

**What can I hear tonight?** EiBi Explorer takes the [EiBi](http://www.eibispace.de/) shortwave and mediumwave schedule and ranks it for your location, the hour and today's space weather. The result is a calendar of bands and times, tuned for a small portable receiver (ATS Mini V4 with H. J. Berndt's firmware).

The one tool is the **Evening Planner**:

- one lane per band (FM, LW, MW, the metre bands, ham bands), time running left to right,
- blocks coloured likely, possible or unlikely, with the reasons,
- a detail drawer with tuning hints and ready-to-copy `user.txt` / `mem.txt` lines,
- an optional AI assistant (bring your own model) that checks weather and sky and writes an evening plan.

The guide in `docs/guide/` explains the challenge, the sources and the model.

## Quick start

Uses [Vite+](https://viteplus.dev/) (`vp`). Do not use npm, pnpm or yarn directly.

```sh
vp install        # install dependencies
vp run data       # download the EiBi schedule and build docs/public/data/eibi.json
vp run dev        # start the dev server
vp run build      # production build
```

## Deployment and data refresh

The site is published to GitHub Pages by `.github/workflows/pages.yml`:

- **Push to `main`:** check, test, build, deploy.
- **Every Monday (and on manual run):** `vp run data` fetches the EiBi schedule; if it changed, the workflow commits `docs/public/data/eibi.json` and redeploys. If nothing changed, nothing happens. The season (`sked-b26.csv`, `sked-a27.csv`, ...) follows the date automatically.

One-time setup: in the repository, **Settings → Pages → Source: GitHub Actions**. The base path (`/<repo>/`) is set by the workflow through `BASE_PATH`; locally it is `/`.

## Structure

```text
docs/                         VitePress content
  index.md, guide/, tools/    home page, guide pages, the tool page
  public/data/                generated eibi.json (from the data script)
.vitepress/theme/tools/evening/
  core/                       data model (types.ts), geometry, sun, propagation
  ui/                         Vue components of the calendar
  assistant/                  AI assistant (loaded lazily)
scripts/fetch-eibi.ts         downloads and converts the EiBi data
data/raw/                     raw EiBi downloads (not committed)
```

## Sources and credit

- Schedules: [EiBi](http://www.eibispace.de/) by Eike Bierwirth, free to copy and distribute.
- Space weather: [NOAA SWPC](https://www.swpc.noaa.gov/) solar flux and planetary K index.
- Weather: [Open-Meteo](https://open-meteo.com/).
- Radio firmware: [H. J. Berndt's ATS Mini firmware](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html).
- Hardware project: [ATS Mini](https://atsmini.github.io/).

## Status

First iteration. The propagation model is a simple rule of thumb, and the design will be revisited.
