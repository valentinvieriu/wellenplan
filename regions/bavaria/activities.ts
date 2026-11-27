// Unscheduled activity worth a lane in Bavaria: amateur voice bands and the
// German weather service's RTTY broadcasts. "Activity, not a schedule".

import type { ActivityDef } from "../../src/domain/types.ts";

const NOTE = "Activity, not a schedule: stations come and go.";
/** DWD maritime weather RTTY, Pinneberg near Hamburg. */
const PINNEBERG = { lat: 53.67, lon: 9.8 };

export const activities = [
  {
    id: "act-ham-80",
    bandId: "ham-80",
    label: "Amateur voice (evening, regional)",
    fromKhz: 3650,
    toKhz: 3750,
    mode: "LSB",
    note: `${NOTE} Regional chats on 80 m, scored for a typical path of about 800 km.`,
    path: { km: 800 },
    scoreKhz: 3700,
  },
  {
    id: "act-ham-40",
    bandId: "ham-40",
    label: "Amateur voice",
    fromKhz: 7100,
    toKhz: 7200,
    mode: "LSB",
    note: `${NOTE} 40 m voice, scored for a typical path of about 800 km.`,
    path: { km: 800 },
    scoreKhz: 7150,
  },
  {
    id: "act-ham-20",
    bandId: "ham-20",
    label: "Amateur voice/SSTV 14230",
    fromKhz: 14150,
    toKhz: 14350,
    mode: "USB",
    note: `${NOTE} 20 m is a daytime and evening DX band; SSTV is usually around 14230 kHz. Scored for about 2500 km.`,
    path: { km: 2500 },
    scoreKhz: 14250,
  },
  ...[4583, 7646, 10100.8].map((khz): ActivityDef => ({
    id: `act-dwd-${khz}`,
    bandId: "sw-other",
    label: "DWD weather RTTY",
    fromKhz: khz,
    toKhz: khz,
    mode: "USB",
    note: `${NOTE} Deutscher Wetterdienst, Pinneberg: radioteletype weather reports. Decoding needs a receiver-specific tuning offset (see the tuning hints).`,
    path: PINNEBERG,
    scoreKhz: khz,
  })),
] satisfies ActivityDef[];
