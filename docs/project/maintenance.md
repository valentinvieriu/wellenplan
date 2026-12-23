# Maintenance

The schedules, the FM list, weather and space weather look after themselves. These jobs are yours:

| Job                                           | When                                          |
| --------------------------------------------- | --------------------------------------------- |
| [Back up the radio](#backups)                 | before every change on it                     |
| [Update dependencies](#dependencies)          | a few times a year                            |
| [Follow a firmware build](#firmware)          | when a new one is published                   |
| [Rescan FM](#fm)                              | after a move or a new antenna, or once a year |
| [Replace the radio's `eibi.txt`](#radio-eibi) | end of March and end of October               |
| [Review dated facts](#dated-claims)           | once a year                                   |

Use `vp` commands only, never npm, pnpm or yarn.

## Every change ends the same way {#checks}

A push to `main` deploys the site. Work on a branch and merge when these pass:

```sh
vp check        # lint, format, types
vp test         # unit tests
vp run build    # production build, fails on dead links
```

Then run `vp run dev` and click through the Planner: **List**, **Timeline** and **Map**, **Radio** and **Meter** bands, a station's details, an export from **My list** and an import. There are no UI tests, so this look is the test.

## Schedule data {#schedules}

Normally there is nothing to do. The `Pages` workflow downloads the sources every Monday at 05:17 UTC, commits `docs/public/data/` only if something changed, and redeploys. The EiBi season changes by itself. How it decides is in [Refreshing the data](../planner/sources.md#refreshing-the-data).

- **The weekly run failed.** Open the run under **Actions** and read the job "Refresh schedule data". A source that was briefly offline is picked up again next week. To retry now, start the workflow with **Run workflow**.
- **A source changed its format.** Fix the parser in `src/adapters/ingest/<source>/`, add a synthetic fixture and a test, and raise the adapter's `version`. `vp run ingest -- --offline` rebuilds from `data/raw/` without a network, and `--force` rewrites every output.
- **You want a deploy without new data.** Start the workflow with **Deploy even if the data did not change**.

## Dependencies {#dependencies}

```sh
vp outdated                      # what is behind
vp update                        # move within the ranges in package.json
vp update <package> --latest     # move one package past its range or exact pin
vp upgrade                       # update vp itself
```

Most packages are pinned to an exact version, so plain `vp update` moves little. Update one group at a time, run [the checks](#checks) after each, and commit each group on its own.

| Group                               | Pinned in                          |
| ----------------------------------- | ---------------------------------- |
| `vite-plus` and the `vite` override | `catalog` in `pnpm-workspace.yaml` |
| `vitepress`, `vue`, `oxc-minify`    | `package.json`, exact              |
| `ai`, `@ai-sdk/*`                   | `package.json`, exact              |
| `zod`, `@types/node`                | `package.json`, ranges             |
| Node and the GitHub Actions         | `.github/workflows/pages.yml`      |

- **Vite+**: `vite-plus` and `vite` move together. The `vite` entry is an alias, `npm:@voidzero-dev/vite-plus-core@<version>`. It must name exactly the version in `dependencies.vite` of `node_modules/vite-plus/package.json`.
- **VitePress** 2 is an alpha: read its release notes first. Take the version of `oxc-minify` that VitePress asks for as a peer. Afterwards look at the built site with `vp run preview`, not only at the build log.
- **AI SDK**: update all of these packages together. Then ask the assistant one question against a provider you have; a local Ollama model is enough. If you use the ChatGPT plan, try it on `vp run dev` too.
- **`@types/node`** follows the Node version in the workflow, 24.
- **Node**: do not go below the version in the workflow, because the scripts rely on its type stripping. Raise the versions of the actions, such as `actions/checkout@v4`, when GitHub announces an end of life.

Commit `pnpm-lock.yaml` together with `package.json` and `pnpm-workspace.yaml`. The workflow installs with a frozen lockfile and fails if they disagree.

## A new firmware build {#firmware}

The receiver profile and the [ATS Mini handbook](/receivers/ats-mini-berndt/) describe particular builds of H. J. Berndt's firmware. New ones appear in the [download section of the devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download). Steps 2 to 5 need no radio.

### 1. Back up the radio {#firmware-backup}

[Make fresh exports, then save the drive files](/receivers/ats-mini-berndt/quick-start#backup). A standard update resets the stored memories and settings. To be able to go back completely, also save the full flash image as described in [Flashing](/receivers/ats-mini-berndt/flashing). With the drive mounted:

```sh
vp run backup -- /Volumes/<RADIO> --label before-update
```

### 2. Download the zip yourself {#firmware-download}

Put it in `data/raw/firmware/`, which is git-ignored, or outside the repository. Keep the image you read last time: the repository has no copy, and the comparison needs it.

::: danger Never commit a firmware image
The images are third-party binaries. Do not commit them and do not paste their contents into the docs.
:::

### 3. Compare the new image with the old one {#firmware-compare}

```sh
vp run firmware -- data/raw/firmware/new.zip --compare data/raw/firmware/old.bin
vp run firmware -- data/raw/firmware/new.zip --out data/raw/firmware
```

[Inside the firmware image](/receivers/ats-mini-berndt/firmware-image) explains what the script reads.

### 4. Act on what differs {#firmware-act}

**Band table** (names, limits, order):

- Update `src/adapters/receivers/ats-mini-berndt/presets.ts`. The Planner's band list and the band codes in the `mem.txt` export follow from it.
- Update the tables on [Bands](/receivers/ats-mini-berndt/bands).

**Menu strings, bandwidth or step tables:**

- Update [Inside the firmware image](/receivers/ats-mini-berndt/firmware-image) and [Controls](/receivers/ats-mini-berndt/controls).
- Update `tips.ts` if a tip names a changed menu item.

**File names, formats or setting keys:**

- Update [Files on the radio](/receivers/ats-mini-berndt/files).
- Update `export.ts` and `etm-import.ts` if a file the Planner writes or reads has changed. Add a synthetic fixture in `fixtures/` and a test, never a file from your radio.
- Update `settings.ts` if a setting key has changed. Its table must match [the setting values](/receivers/ats-mini-berndt/files#setting-values).

**A section is missing from the report:** the script did not find the table, which does not mean that it is gone. The finder in `scripts/lib/esp-image.ts` may need to learn the new layout, with a test in `esp-image.test.ts`.

**Nothing differs:** go on with step 5.

### 5. Record the build in the docs {#firmware-record}

- [Changelog](/receivers/ats-mini-berndt/changelog): a new entry from the devlog, in your own words.
- [Inside the firmware image](/receivers/ats-mini-berndt/firmware-image): build date and what a user can notice.
- [The list of builds that were read](/receivers/ats-mini-berndt/firmware-image#builds): archive name, file name, size, date and SHA-256 of the `.bin`.
- [Flashing](/receivers/ats-mini-berndt/flashing): only if the file names on the devlog have changed.

### 6. Flash and check on the radio {#firmware-flash}

1. Follow [Flashing](/receivers/ats-mini-berndt/flashing).
2. Compare [the build date on the radio](/receivers/ats-mini-berndt/troubleshooting#build) with the build you flashed.
3. Restore the lists you need from your backup.
4. Export `user.txt` and `mem.txt` from **My list**, copy them to the radio and load them.
5. Run an ETM scan, export `etm.txt` and import it into the Planner.
6. Back up again:

```sh
vp run backup -- /Volumes/<RADIO> --label after-update
```

If a `mem.txt` does not load on the new build, set `receiver: atsMiniBerndt({ memBand: "all" })` in `wellenplan.config.ts` ([what it does](/planner/from-plan-to-radio#plan-to-radio-my-list)).

### 7. Run the checks {#firmware-checks}

Run [the checks](#checks) and merge.

## FM rescan {#fm}

A rescan updates your own measurements in the Planner and changes nothing in the repository.

1. Pull the antenna fully out and run an ETM scan on FM ([Scanning](/receivers/ats-mini-berndt/scanning#etm)).
2. [Export it to `etm.txt`](/receivers/ats-mini-berndt/quick-start#export).
3. In the Planner, set your place, click **My list** and then **Import stations from your ATS Mini**.
4. Click **Clear imported** if you want to drop stations you no longer receive. A new scan is added to the earlier ones.
5. Choose the file and import it.

The official and listed stations stay as they are ([how the three kinds are merged](../planner/sources.md#how-the-fm-lane-decides-what-to-show)).

Do not put scans into `regions/<name>/fm.ts`. Every visitor sees that file, and what a radio receives depends on where it stands. It holds only what the broadcasters publish. Reread their frequency tables about once a year; for Bavaria they are linked in `regions/bavaria/notes.md`.

## The radio's own `eibi.txt` {#radio-eibi}

The site changes the season by itself. The radio does not: it reads the `eibi.txt` on its drive.

1. [Back up the radio](#backups).
2. On a Mac, empty the Trash while the drive is connected. The drive has room for one `eibi.txt`, not for two, and a deleted file in the Trash still takes its space.
3. Replace `eibi.txt` and `README.txt` as described in [the EiBi files](/receivers/ats-mini-berndt/files#eibi).
4. Check that the file on the drive is complete. On a full drive the copy is cut short.

## Backups {#backups}

Before you change anything on the radio, by drive or with [Radio Control](/radio-control/using), back it up:

```sh
vp run backup -- /Volumes/<RADIO>
```

The script copies the files named by the receiver profile into `radio-backups/<receiver>/<YYYY-MM-DD>/` and writes a `manifest.json`. It adds the time to the folder name if that day already has a snapshot, and skips a snapshot that is identical to the previous one.

- `--label <note>` stores a note in the manifest.
- `--receiver <id>` stops the command if `wellenplan.config.ts` names another receiver.
- Without a path the command lists the snapshots.

The script copies only what is on the drive. Memories and settings that live inside the radio need a [fresh export](/receivers/ats-mini-berndt/quick-start#export) first. `radio-backups/` is your personal data: it is git-ignored and must never be committed.

## Public receivers {#web-receivers}

The receivers behind **Listen in …** belong to private people and can move or close. When a link no longer opens, run `vp run receivers` and [choose another one](./fork-and-adapt.md#web-receivers).

## Dated facts in the docs {#dated-claims}

About once a year, recheck the facts that can change without notice, and the code that depends on them:

- the terms of the sources, used and not used, on [Sources](../planner/sources.md),
- the list of firmware builds in the ATS Mini handbook,
- the versions and tables in [Other Firmware](/receivers/ats-mini-berndt/other-firmware), and its date,
- the notes in `regions/<name>/notes.md`.

The model has its own rule: when a constant or rule in `src/domain/propagation.ts` or `src/domain/antenna.ts` changes, [How we calculate](../planner/how-we-calculate.md) changes in the same commit.
