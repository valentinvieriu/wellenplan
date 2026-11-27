# Bavaria region notes

Reference material for maintaining `regions/bavaria/`. Not published on the site.

## FM references

- BR frequency tables per Regierungsbezirk (official, used for `fm.ts` entries marked `verified: "official"`):
  `https://www.br.de/unternehmen/inhalt/technik/ukw-<region>100.html` with region one of
  oberbayern, niederbayern, schwaben, oberpfalz, oberfranken, mittelfranken, unterfranken.
- RadioMap München (browse local stations): https://radiomap.eu/de/muenchen
- BLM Funkanalyse, Munich local stations (planning data per station, PDFs):
  https://www.blm.de/de/wir-forschen/funkanalyse-bayern/fab-hoerfunk_neu/lokale-standorte_hf/muenchen.cfm

- German Wikipedia list of FM transmitters (CC BY-SA 4.0, source of `wikipedia-fm-de.json`):
  https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland

Checked claims (27 Nov 2026):

- BNetzA: only format descriptions are public; data is a closed user group. A claimed public
  "Datenlizenz Deutschland" dump could not be confirmed.
- Wikidata: P2144 is frequency in Hz; P4331 is an Irish school roll number, not RDS PI. No RDS PI property verified.
- RDS PI: only Bayern 2 = D312 (88.4 MHz) observed. D311 Bayern 1 and D313 Bayern 3 are reported, unverified.
- Austria RTR frequency book is open data: possible future source for Alpine spillover.

Not usable as data sources (terms): FMLIST / FMSCAN / maps.fmdx.org (written permission needed
for public software), Bundesnetzagentur transmitter data (closed user group, no sharing).

## Listening notes

- Receiver time zone is CET (UTC+1) in winter, CEST (UTC+2) in summer; the app uses the browser's zone.
- Strong local FM with RDS clock (sync the radio before using schedules): Bayern 2 88.4 MHz (Ismaning).
- Reception rules: public broadcasting, publicly intended weather services (DWD) and amateur radio
  are fine to listen to; non-public communications are restricted in Germany.
