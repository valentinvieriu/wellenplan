// Lists the public shortwave receivers (KiwiSDR) nearest to the region's default
// place, to pick the `webReceivers` of regions/<name>/region.ts. Prints to stdout.
//
//   vp run receivers
//   vp run receivers -- 52.5 13.4     around another place: latitude, longitude
//
// The place stays on this computer: the script loads the whole list.

import config from "../wellenplan.config.ts";
import { nearestReceivers } from "./lib/kiwi-list.ts";

const LIST = "http://rx.linkfanel.net/kiwisdr_com.js";
const SHOWN = 12;

const args = process.argv.slice(2).filter((a) => a !== "--");
const [lat, lon] = args.map(Number);
if (args.length && !(args.length === 2 && Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) {
  console.error("Give a latitude and a longitude, for example: vp run receivers -- 52.5 13.4");
  process.exit(1);
}
const place = args.length ? { lat, lon, label: `${lat}, ${lon}` } : config.region.defaultPlace;

const res = await fetch(LIST, { signal: AbortSignal.timeout(30_000) });
if (!res.ok) throw new Error(`${LIST}: HTTP ${res.status}`);
const list = nearestReceivers(await res.text(), place).slice(0, SHOWN);

console.log(`Public shortwave receivers near ${place.label}\n`);
console.log("   km  SNR  in use  place and address");
for (const r of list) {
  const bare = /^\d+(?:\.\d+){3}$/u.test(new URL(r.url).hostname) ? "  (bare IP: may change)" : "";
  console.log(
    `${String(r.km).padStart(5)}  ${String(r.snr).padStart(3)}  ${`${r.users} of ${r.places}`.padEnd(7)} ${r.place}\n${" ".repeat(20)}${r.url}${bare}`,
  );
}
const best = list[0];
if (best)
  console.log(`
SNR is measured by the receiver itself, in dB: 20 or more is good.
Try one at a frequency you know, for example ${best.url}/?f=9570am
Then add it to webReceivers in your region.ts, for example:

  {
    label: ${JSON.stringify(best.place)},
    lat: ${best.lat.toFixed(2)},
    lon: ${best.lon.toFixed(2)},
    url: (khz) => \`${best.url}/?f=\${khz}am\`,
  },`);
