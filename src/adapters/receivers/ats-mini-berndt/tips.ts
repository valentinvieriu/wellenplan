// Short receiver tips for the assistant, keyed by mode or topic.

export const tips: Readonly<Record<string, string>> = {
  AM: "AM: bandwidth about 4 kHz (2 to 3 kHz if a neighbour interferes), step 5 kHz on shortwave, AGC on, band ALL. Extend the telescopic antenna, hold the radio (it needs a ground) and sit near a window; run on battery. Judge by SNR, the second SIGNAL number, not by RSSI.",
  MW: "Mediumwave: AM, step 9 kHz in Europe, AGC on. Mostly after dark. The radio has no ferrite antenna; mediumwave comes in through the telescopic antenna, which is very short for these waves, so expect only the stronger stations. Hold the radio and go to a window or outdoors. Chargers, LED lamps and computers raise the noise floor.",
  FM: "FM: bandwidth auto, step 100 kHz, AutoMute off; station names come from RDS. Standard ETM scans 87 to 108 MHz in about 30 s (Backlight 66 + ETM starts at 65 MHz). Keep FM out of user.txt; use mem.txt presets.",
  USB: "USB: normal above 10 MHz (also utility and aero). Bandwidth 2.2 to 3 kHz, fine step 0.1 or 0.01 kHz, AGC on. Standard ETM in SSB only loads predefined reference frequencies; Backlight 34/35 + ETM gives a preview scanner. Keep stored BFO values in mem.txt.",
  LSB: "LSB: normal below 10 MHz (80 m, 40 m ham). Bandwidth 2.2 to 3 kHz, fine step 0.1 or 0.01 kHz, AGC on. user.txt labels recall as AM; switch to LSB manually or use a mem.txt memory.",
  files:
    "user.txt: first line 9998, then `kHz,Label` ascending (integer kHz, short ASCII label); replaces the whole AM directory. mem.txt: first line 9999, then `slot,freq,band,mode,bfo` (slot 01 to 64, mode 0 FM 1 LSB 2 USB 3 AM, band 19 ALL, FM freq in 10 kHz units, 09550 = 95.5 MHz); overwrites only the listed slots. Back up memo.txt and your old user.txt first.",
};
