// Static radio hints distilled from README-ATS-Mini-Berndt.md (repo root).

const SW_AM = [
  "Mode AM. Bandwidth about 4 kHz; narrower (2.5-3 kHz) if a neighbouring station splashes in.",
  "Step 5 kHz on the broadcast bands. AGC on, AutoMute OFF (otherwise weak signals are muted).",
  "Use ETM (Easy Tuning Mode) on a broadcast band (tune e.g. 6160, step 5, ordinary backlight such as 40, decoder off): about 40 s scan; then browse hits (TUNE Enn) and listen for the station ID.",
  "To keep a find: Store it as a memory, and add a concise label to user.txt.",
];

export const RADIO_TIPS = {
  AM: SW_AM,
  MW: [
    "Mode AM, bandwidth about 4 kHz (2-3 kHz if a neighbour interferes), step 9 kHz in Europe. AGC on.",
    "Mediumwave carries mostly after dark; the telescopic antenna is nearly useless on MW, so rotate the whole radio (its ferrite antenna is directional) and move it near a window.",
    "Mains chargers, LED lamps and computers raise the noise floor a lot: run on battery.",
  ],
  FM: [
    "Mode FM, bandwidth auto, step 100 kHz, auto gain, AutoMute OFF. Station names come from RDS.",
    "FM scan: standard ETM takes about 30 s across 87-108 MHz. Backlight 66 + ETM starts at 65 MHz.",
    "Do not put FM frequencies into user.txt (they clash with kHz values). Use mem.txt for FM presets.",
  ],
  USB: [
    "Single sideband: USB is normal above 10 MHz (20 m ham and up), also for utility/aero. Bandwidth about 2.2-3 kHz, fine tuning step 0.1 or 0.01 kHz, AGC on, tune by ear for natural voice.",
    "Standard ETM in SSB only loads predefined SSB reference frequencies; it is not a live scan. Backlight 34/35 + ETM gives a preview scanner that supports SSB.",
    "Stored BFO values in mem.txt matter for SSB: keep exported values.",
  ],
  LSB: [
    "Single sideband: LSB is normal below 10 MHz for amateur voice (80 m, 40 m). Bandwidth about 2.2-3 kHz, fine step 0.1 or 0.01 kHz, AGC on, tune by ear.",
    "Station labels (user.txt) are recalled as AM; switch to LSB manually or use a mem.txt memory.",
  ],
  general: [
    "Antenna: extend the telescopic antenna and put the radio near a window; compare positions and times. Run on battery and unplug noisy chargers; keep away from LED lamps, computers and power supplies.",
    "user.txt format: first line 9998, then one line per station `kHz,Label` (integer kHz, ascending order, short label). It replaces the whole AM directory. Example: `6125,TURKEY`.",
    "mem.txt format: first line 9999, then lines `slot,frequency,band,mode,bfo` e.g. `22,06000,19,3,0` (slot 01-64, mode 0 FM 1 LSB 2 USB 3 AM, band 19 = ALL). FM frequency is in 10 kHz units (09550 = 95.5 MHz). Back up before importing.",
    "Set the clock before logging: sync time on a station with RDS or set it manually.",
  ],
} as const;
