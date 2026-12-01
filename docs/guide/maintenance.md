# Maintenance

What changes over time, and what to do when it does. Most of it is automatic. Three jobs are done by hand: updating dependencies, following a new firmware build, and rescanning FM.

## In short {#short}

- Schedules and the listed FM transmitters refresh every Monday through the `Pages` workflow. Weather and space weather are fetched live. Neither needs you.
- You update dependencies, follow new firmware builds, rescan FM and swap the radio's `eibi.txt` twice a year.
- Locally use `vp` commands only. The workflow runs the same package scripts through pnpm; you do not.
- Every change ends with `vp check`, `vp test` and `vp run build`.

## At a glance {#at-a-glance}

| What changes                                    | When                                              | Who does it                         |
| ----------------------------------------------- | ------------------------------------------------- | ----------------------------------- |
| Schedules (EiBi) and the listed FM transmitters | Weekly                                            | The `Pages` workflow, automatically |
| Weather and space weather                       | Live                                              | The browser, nothing to do          |
| [Dependencies](#dependencies)                   | When you choose, a few times a year               | You                                 |
| [Firmware build](#firmware)                     | When the author publishes one                     | You                                 |
| [FM stations around you](#fm)                   | After a move, a new antenna, or about once a year | You                                 |
| [The radio's own `eibi.txt`](#radio-eibi)       | End of March and end of October                   | You                                 |
| [Dated claims in the docs](#dated-claims)       | About once a year                                 | You                                 |

## Every change ends the same way {#checks}

A push to `main` deploys the site, so work on a branch and merge when these pass:

```sh
vp check        # lint, format, types
vp test         # unit tests
vp run build    # production build, fails on dead links
```

Then open the site once (`vp run dev`) and click through the planner: both views, the detail drawer, an export from "My list" and an import. There are no UI tests, so this look is the test.

## Schedule data {#schedules}

Nothing to do in the normal case. The `Pages` workflow runs the package script `ingest` (the script behind `vp run ingest`; CI calls it as `pnpm run ingest`) every Monday at 05:17 UTC, commits `docs/public/data/` only when a source changed, and redeploys. The EiBi season is chosen automatically (`season: "auto"`: today's season, falling back to the previous one until the new file exists). Details are on [Sources](./sources.md#refreshing-the-data).

By hand:

- **The weekly run failed.** Open the run under Actions and read the "Refresh schedule data" job. A source that was briefly offline fixes itself next week. To retry now, start the workflow by hand ("Run workflow").
- **A source changed its format.** Fix the parser in `src/adapters/ingest/<source>/`, add a synthetic fixture and a test for the new shape, and raise the adapter's `version`. The runner rewrites an output when the raw hash, the `version` or the normalized JSON differs from the file on disk; the `version` bump is what records the parser change in `manifest.json` and keeps the rule explicit. To rebuild without a network, run `vp run ingest -- --offline` (reads `data/raw/` only); `--force` rewrites every output.
- **You changed something else and want a deploy without new data.** Start the workflow by hand with "Deploy even if the data did not change".

## Dependencies {#dependencies}

Nothing updates dependencies automatically. Use `vp` only, never npm, pnpm or yarn. (The workflow itself installs with pnpm and a frozen lockfile; that is CI, not something you run.)

```sh
vp outdated                      # what is behind
vp update                        # move within the ranges in package.json
vp update <package> --latest     # move one package past its range or exact pin
vp upgrade                       # update vp itself
```

Most packages are pinned to an exact version on purpose, so plain `vp update` moves little. Update one group at a time, run [the checks](#checks) after each, and commit each group on its own. A break is then easy to trace.

| Group                                                | Where it is pinned                 | What to watch                                                                                                                                                                                                                                                              |
| ---------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vite+ (`vite-plus` and the `vite` override)          | `catalog` in `pnpm-workspace.yaml` | The two move together. The `vite` entry is an alias (`npm:@voidzero-dev/vite-plus-core@<version>`) and must be exactly the one the new `vite-plus` names in its own `package.json` (`node_modules/vite-plus/package.json`, `dependencies.vite`).                           |
| VitePress (`vitepress`, with `vue` and `oxc-minify`) | `package.json`, exact              | VitePress 2 is an alpha: read its release notes first. `oxc-minify` is there because VitePress asks for it as a peer; take the version it asks for. After the update, look at the built site (`vp run preview`), not only at the build log.                                |
| AI SDK (`ai`, `@ai-sdk/*`)                           | `package.json`, exact              | Update all of them together. There are no evals, so ask the assistant one question in the browser against a provider you have (a local Ollama model is enough). If you use the ChatGPT plan, try it on `vp run dev` too: it goes through `@ai-sdk/openai`'s Responses API. |
| `zod`, `@types/node`                                 | `package.json`, ranges             | `@types/node` follows the Node version of the workflow (24).                                                                                                                                                                                                               |
| Node and the GitHub Actions                          | `.github/workflows/pages.yml`      | The scripts run TypeScript through Node's type stripping, so do not go below the Node version in the workflow. Raise the action versions (`actions/checkout@v4` and the others) when GitHub announces an end of life.                                                      |

`pnpm-lock.yaml` changes with every update: commit it together with `package.json` and `pnpm-workspace.yaml`. The workflow installs with a frozen lockfile and fails if they disagree.

## A new firmware build {#firmware}

The receiver profile and the [ATS Mini pages](/receivers/ats-mini-berndt/) describe particular builds of H. J. Berndt's firmware. When the author publishes a new one (the [devlog download section](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download)), go through this list. The steps before flashing need no radio.

**1. Back up the radio.**

```sh
vp run backup -- /Volumes/<RADIO> --label before-update
```

**2. Download the zip yourself.** Put it in `data/raw/firmware/` (git-ignored) or outside the repository. Firmware images are third-party binaries: never commit them and never paste their contents into the docs. Keep the image of the build you read last time, because the repository keeps none and the comparison needs it. The builds read so far, with sizes and hashes, are listed on [Bands and presets](/receivers/ats-mini-berndt/bands#method).

**3. Read the new image and compare it with the old one.**

```sh
vp run firmware -- data/raw/firmware/new.zip --compare data/raw/firmware/old.bin
vp run firmware -- data/raw/firmware/new.zip --out data/raw/firmware
```

What the script reads and how sure each part is: [Inside the firmware image](/receivers/ats-mini-berndt/firmware-image#about).

**4. Act on what differs.**

| The report shows                       | Change                                                                                                                                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Band table (names, limits, order)      | `src/adapters/receivers/ats-mini-berndt/presets.ts` and the tables on [Bands and presets](/receivers/ats-mini-berndt/bands). The planner's band chips and the band codes in the `mem.txt` export follow from this table. |
| Menu strings, bandwidth or step tables | [Inside the firmware image](/receivers/ats-mini-berndt/firmware-image), [Controls](/receivers/ats-mini-berndt/controls), and `tips.ts` if a tip names a menu item.                                                       |
| File names, formats or setting keys    | [Files and formats](/receivers/ats-mini-berndt/files); `export.ts` and `etm-import.ts` if a file the planner writes or reads changed. Add a synthetic fixture in `fixtures/` and a test, never a file from your radio.   |
| A section is missing from the report   | The table was not found, which does not mean it is gone. The finder in `scripts/lib/esp-image.ts` may need to learn the new layout (with a test in `esp-image.test.ts`).                                                 |
| Nothing                                | Only the build records in step 5.                                                                                                                                                                                        |

**5. Record the build in the docs.**

- [Changelog](/receivers/ats-mini-berndt/changelog): a new entry from the devlog, in your own words.
- [Inside the firmware image](/receivers/ats-mini-berndt/firmware-image#builds): the build date string and what a user can notice.
- [Bands and presets](/receivers/ats-mini-berndt/bands#method): archive name, file name, size, date and SHA-256 of the `.bin`.
- [Flashing](/receivers/ats-mini-berndt/flashing#builds): only if the file names on the devlog changed.

**6. Flash, then check on the radio.** Follow [Flashing](/receivers/ats-mini-berndt/flashing). Afterwards:

- The name of the last BAND entry and the startup screen tell you which build is running.
- Export `user.txt` and `mem.txt` from "My list", copy them to the radio and load them.
- Run an ETM scan, export `etm.txt` and import it into the planner.
- Back up again: `vp run backup -- /Volumes/<RADIO> --label after-update`.

If a `mem.txt` with narrow band codes does not load on the new build, set `receiver: atsMiniBerndt({ memBand: "all" })` in `wellenplan.config.ts` (see [Your radio](./your-radio.md#plan-to-radio-my-list)).

**7. Run [the checks](#checks).**

## FM rescan {#fm}

FM has three layers (see [Sources](./sources.md#how-the-fm-lane-decides-what-to-show)), and a rescan can feed two of them.

### For yourself, in the browser {#fm-browser}

This needs no change to the repository and is enough for most uses.

1. On the radio, run an ETM-FM scan with the antenna fully out ([Scanning](/receivers/ats-mini-berndt/scanning#etm)).
2. Export the result to `etm.txt` (Backlight 53 + Freeze, see [etm.txt](/receivers/ats-mini-berndt/scanning#etm-txt)).
3. In the planner, set your place, choose "Import from radio" and pick the file.

The stations are stored in your browser for that place and shown as measured. Importing a newer scan for the same place is the whole rescan.

### For the region file {#fm-region}

`regions/<name>/fm.ts` is what every visitor sees. It is curated by hand and never scraped, and no script edits it. Review it after a move, a new antenna, or about once a year.

1. Scan and export as above. ETM favours speed over accuracy, so scan twice and trust what shows up both times.
2. Take a snapshot: `vp run backup -- /Volumes/<RADIO> --label fm-scan`. The scan is then in `radio-backups/<receiver>/<date>/etm.txt`.
3. Go through the file next to `fm.ts`. The frequency column is in units of 10 kHz: `8840` is 88.4 MHz.

| In the scan                                    | In `fm.ts`                                                                                                                                                                 |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A row with an RDS name                         | Add the entry or raise it to `verified: "rds"`. Put the PI code in `note`.                                                                                                 |
| A strong carrier without a name                | Find the station for that frequency (the listed entry in the planner, the broadcaster's table, the references in `regions/<name>/notes.md`). Add it as `verified: "scan"`. |
| Nothing, where `fm.ts` has a `scan` entry      | Missing in both scans: remove the entry, or keep it as `unverified` with a note.                                                                                           |
| Nothing, where `fm.ts` has an `official` entry | Keep it. Check it against the broadcaster's table instead: a scan from one spot does not disprove a transmitter.                                                           |

4. Give changed entries a dated `source`, for example `"ETM scan 2027-03"`, and add the date of the review to `regions/<name>/notes.md`.
5. Run [the checks](#checks).

Only facts go into the repository: frequency, name, PI code. The `etm.txt` itself stays in `radio-backups/`, which is git-ignored personal data. Do not copy it into fixtures or docs.

The `official` entries have their own review: reread the broadcaster's frequency tables (for Bavaria the BR tables linked in `regions/bavaria/notes.md`) about once a year. The listed transmitters from Wikipedia refresh every week with the schedules.

## The radio's own `eibi.txt` {#radio-eibi}

The site switches to a new EiBi season by itself. The radio does not: its lookup reads the `eibi.txt` on its drive. At the end of March and the end of October, back up the radio, then replace `eibi.txt` and `README.txt` as described in [Files and formats](/receivers/ats-mini-berndt/files#eibi). Check afterwards that the file on the drive is complete.

## Dated claims in the docs {#dated-claims}

Some pages state when a fact was checked: the FM sources and the list of rejected sources on [Sources](./sources.md), the build table on [Bands and presets](/receivers/ats-mini-berndt/bands#method), the notes in `regions/<name>/notes.md`. About once a year, recheck the ones you rely on and update the date. If a term of use changed, the code that uses the source changes with it.

The model has its own rule: when a constant or rule in `src/domain/propagation.ts` changes, [How we calculate](./how-we-calculate.md) changes in the same commit.

## Sources {#sources}

This page relies on these files:

- `.github/workflows/pages.yml`: schedule, jobs, Node version, `force_deploy` input.
- `scripts/ingest.ts` (`--offline`, `--force`, the rewrite rule), `scripts/radio-backup.ts` (`--label`, `--receiver`), `scripts/firmware-info.ts` (`--compare`, `--out`, `--json`, `--strings`), `scripts/lib/esp-image.ts`.
- `package.json` and `pnpm-workspace.yaml`: scripts, pins, the `catalog` and the `vite` override.
- `src/adapters/receivers/ats-mini-berndt/` (`presets.ts`, `export.ts`, `etm-import.ts`, `tips.ts`, `index.ts` for `memBand`).
- `src/app/fm.ts`, `src/domain/types.ts` (`FmEntry`), `regions/bavaria/fm.ts` and `notes.md`.
- `wellenplan.config.ts`, `wellenplan.ingest.ts`.
