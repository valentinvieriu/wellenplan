// Writes the coastlines and borders the Planner draws, from Natural Earth
// (public domain). Run it only to refresh the borders, or after changing the
// region's default place: node scripts/world-map.ts
//
//   src/ui/world.json  1:110m, behind the small globe in a station's details
//   src/ui/map.json    1:10m, behind the map view: about 1 km exact at the
//                      region's default place, coarser the further away
//
// Format: each line is [lon, lat, dLon, dLat, ...], the first point as it is and
// every other one as the step from the point before; in tenths of a degree in
// world.json, in hundredths in map.json.
import { writeFile } from "node:fs/promises";
import { distanceKm } from "../src/domain/geo.ts";
import config from "../wellenplan.config.ts";

const BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson";

type Point = [number, number];
type Ring = Point[];
interface Feature {
  properties: Record<string, unknown>;
  geometry:
    | { type: "Polygon" | "MultiLineString"; coordinates: Ring[] }
    | { type: "MultiPolygon"; coordinates: Ring[][] }
    | { type: "LineString"; coordinates: Ring };
}

async function features(name: string): Promise<Feature[]> {
  const res = await fetch(`${BASE}/${name}.geojson`);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return ((await res.json()) as { features: Feature[] }).features;
}
const linesOf = ({ geometry: g }: Feature): Ring[] =>
  g.type === "LineString"
    ? [g.coordinates]
    : g.type === "MultiPolygon"
      ? g.coordinates.flat()
      : g.coordinates;
const lines = async (name: string) => (await features(name)).flatMap(linesOf);

function pack(ring: Ring, perDegree: number): number[] {
  const out: number[] = [];
  let [x, y] = [0, 0];
  for (const [lon, lat] of ring) {
    const [nx, ny] = [Math.round(lon * perDegree), Math.round(lat * perDegree)];
    if (out.length && nx === x && ny === y) continue;
    out.push(nx - x, ny - y);
    [x, y] = [nx, ny];
  }
  return out;
}

async function save(file: string, data: Record<string, number[][]>) {
  const text = `${JSON.stringify(data)}\n`;
  await writeFile(new URL(`../src/ui/${file}`, import.meta.url), text);
  const counts = Object.entries(data).map(([name, l]) => `${l.length} ${name}`);
  console.log(`${file}: ${counts.join(", ")}, ${(text.length / 1024).toFixed(0)} KiB`);
}

// ------------------------------------------------------------- the globe

/** Antarctica has no broadcasters and a seam along the date line. */
const inhabited = (ring: Ring) => ring.some(([, lat]) => lat > -60);

await save("world.json", {
  land: (await lines("ne_110m_land")).filter(inhabited).map((r) => pack(r, 10)),
  borders: (await lines("ne_110m_admin_0_boundary_lines_land")).map((r) => pack(r, 10)),
});

// --------------------------------------------------------------- the map

const home = config.region.defaultPlace;
/** How far a line may move at a point, in km. */
const allowedKm = ([lon, lat]: Point) =>
  Math.min(50, 1 + distanceKm(home.lat, home.lon, lat, lon) / 250);

/** From a point to the line through two others, in km; flat, which is enough here. */
function offKm(p: Point, a: Point, b: Point): number {
  const k = Math.cos((p[1] * Math.PI) / 180);
  const [bx, by] = [(b[0] - a[0]) * k, b[1] - a[1]];
  const [px, py] = [(p[0] - a[0]) * k, p[1] - a[1]];
  const len = bx * bx + by * by;
  const t = len ? Math.max(0, Math.min(1, (px * bx + py * by) / len)) : 0;
  return Math.hypot(px - t * bx, py - t * by) * 111.2;
}

/** Douglas-Peucker: keeps the points that stand out by more than is allowed there. */
function simplify(ring: Ring): Ring {
  const keep = new Set([0, ring.length - 1]);
  const todo: Point[] = [[0, ring.length - 1]];
  for (let span = todo.pop(); span; span = todo.pop()) {
    const [a, b] = span;
    let [worst, at] = [1, 0];
    for (let i = a + 1; i < b; i++) {
      const off = offKm(ring[i], ring[a], ring[b]) / allowedKm(ring[i]);
      if (off > worst) [worst, at] = [off, i];
    }
    if (!at) continue;
    keep.add(at);
    todo.push([a, at], [at, b]);
  }
  return ring.filter((_, i) => keep.has(i));
}

/** The source cuts a border into short pieces, which could not be simplified one by one. */
function joined(pieces: Ring[]): Ring[] {
  const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
  const left = [...pieces];
  const out: Ring[] = [];
  for (let line = left.pop(); line; line = left.pop()) {
    for (let grown = true; grown;) {
      grown = false;
      for (const [i, p] of left.entries()) {
        const [head, tail] = [line[0], line[line.length - 1]];
        if (same(tail, p[0])) line = [...line, ...p.slice(1)];
        else if (same(tail, p[p.length - 1])) line = [...line, ...p.toReversed().slice(1)];
        else if (same(head, p[p.length - 1])) line = [...p, ...line.slice(1)];
        else if (same(head, p[0])) line = [...p.toReversed(), ...line.slice(1)];
        else continue;
        left.splice(i, 1);
        grown = true;
        break;
      }
    }
    out.push(line);
  }
  return out;
}

const fine = (ring: Ring) => pack(simplify(ring), 100);
const areas = async (name: string) => (await lines(name)).map(fine).filter((l) => l.length > 6);

const all = await features("ne_10m_admin_0_boundary_lines_land");
const kind = (f: Feature) => String(f.properties.FEATURECLA);
/** Everything else is disputed or a line of control: the map draws it dashed. */
const agreed = (f: Feature) =>
  kind(f).startsWith("International boundary") && f.properties.FCLASS_ISO !== "Unrecognized";
/** Limits of leases and overlays are no borders. */
const drawn = all.filter((f) => !/limit/iu.test(kind(f)));
const bordersOf = (list: Feature[]) =>
  list
    .flatMap((f) => joined(linesOf(f)))
    .map(fine)
    .filter((l) => l.length > 2);

await save("map.json", {
  land: await areas("ne_10m_land"),
  lakes: await areas("ne_10m_lakes"),
  borders: bordersOf(drawn.filter(agreed)),
  disputed: bordersOf(drawn.filter((f) => !agreed(f))),
});
