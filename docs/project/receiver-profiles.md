# Receiver profiles

A receiver profile is how Wellenplan learns what your radio offers. This page lists what a profile provides, where each part shows on the site, and where the radio's own handbook comes from. Writing a new profile is described in [Fork and adapt](/project/fork-and-adapt#write-a-receiver-adapter).

## In short {#short}

- One **receiver profile** is configured in `wellenplan.config.ts`. The Planner and Radio Control ask it for everything radio-specific and never check which radio it is.
- A different radio means a different profile, nothing else.
- The profile's `shortLabel` is the receiver's name in the site menu, and its `docsPath` is the folder of its handbook. The handbook's sidebar is the entry in `receivers` in `.vitepress/sidebars.ts` whose key is the profile's `id`.
- The reference profile is the ATS Mini V4 with Berndt firmware: [ATS Mini handbook](/receivers/ats-mini-berndt/).

## What the receiver profile provides {#what-the-receiver-profile-provides}

| Part                         | Where it shows                                                                                                                                                                                           |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Capabilities**             | The frequency ranges, modes and number of memory slots the radio has. The profile declares them, but nothing in the planner reads them yet.                                                              |
| **Tuning hints**             | In the detail view of a broadcast: step, mode, bandwidth and notes for the radio's menu (for example "Band SW2 (5500–6500 kHz)").                                                                        |
| **Band presets**             | The radio's own BAND presets (menu 10), if the profile lists it: the planner is grouped by it (see below).                                                                                               |
| **Antenna socket**           | In the detail view's Antenna section: whether the socket is high-impedance or matched decides if the tuned size of a rod is the advice ([how it is calculated](/planner/how-we-calculate#antenna-size)). |
| **Exporters**                | In "My list": one section per export format with Copy and Download buttons, for example the files the radio reads from its USB drive. The detail view shows the same lines for one broadcast.            |
| **Importers**                | The "Import from radio" button (under "More" on a narrow screen): a choice of file type, for example the scan file or the memories the radio writes.                                                     |
| **Assistant tips**           | Short radio-specific hints the assistant may quote.                                                                                                                                                      |
| **Menu name** (`shortLabel`) | The receiver's name in the site menu, for example "ATS Mini". Without it the menu uses `label`.                                                                                                          |
| **Handbook** (`docsPath`)    | The folder of the receiver's handbook, for example `/receivers/ats-mini-berndt/`. Its sidebar is the entry in `receivers` in `.vitepress/sidebars.ts` whose key is the profile's `id`.                   |
| **Backup files**             | Which files `vp run backup` copies from the radio's drive. This is a command, not part of the planner screen.                                                                                            |
| **USB link**                 | The [Radio Control](/radio-control/), on a local copy of the site: the commands the radio takes over its USB serial port, if the profile lists them.                                                     |

The planner never checks which receiver is configured: it renders whatever the profile offers. A different radio means a different profile, nothing else. See [Fork and adapt](/project/fork-and-adapt#write-a-receiver-adapter).

## Device details {#device-details}

Everything specific to the ATS Mini lives in its own handbook: [first station](/receivers/ats-mini-berndt/), [USB drive and backups](/receivers/ats-mini-berndt/quick-start), [files](/receivers/ats-mini-berndt/files), [controls](/receivers/ats-mini-berndt/controls), [signal and noise](/receivers/ats-mini-berndt/signal), [antennas](/receivers/ats-mini-berndt/antennas), [scanning](/receivers/ats-mini-berndt/scanning), [decoders](/receivers/ats-mini-berndt/decoders), [image decoders](/receivers/ats-mini-berndt/image-decoders), [remote control](/receivers/ats-mini-berndt/remote-control) and [troubleshooting](/receivers/ats-mini-berndt/troubleshooting).

## Sources {#sources}

- The contract: `ReceiverProfile` in `src/ports/index.ts`. The reference profile: `src/adapters/receivers/ats-mini-berndt/`, registered in `wellenplan.config.ts`.
- The handbook sidebars: `.vitepress/sidebars.ts` (`receivers`).
