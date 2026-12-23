// Writes src/ui/world.json: the coastlines and country borders behind the small
// globe in the Planner's details. Source: Natural Earth 1:110m, public domain.
// Run it only to refresh the borders: node scripts/world-map.ts
//
// Format: each line is [lon, lat, dLon, dLat, ...] in tenths of a degree, the
// first point as it is and every other one as the step from the point before.
import { writeFile } from "node:fs/promises";

const BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson";

type Ring = [number, number][];
interface Collection {
  features: {
    geometry:
      | { type: "Polygon" | "MultiLineString"; coordinates: Ring[] }
      | { type: "MultiPolygon"; coordinates: Ring[][] }
      | { type: "LineString"; coordinates: Ring };
  }[];
}

async function lines(name: string): Promise<Ring[]> {
  const res = await fetch(`${BASE}/${name}.geojson`);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  const { features }: Collection = await res.json();
  return features.flatMap(({ geometry: g }) =>
    g.type === "LineString"
      ? [g.coordinates]
      : g.type === "MultiPolygon"
        ? g.coordinates.flat()
        : g.coordinates,
  );
}

function pack(ring: Ring): number[] {
  const out: number[] = [];
  let [x, y] = [0, 0];
  for (const [lon, lat] of ring) {
    const [nx, ny] = [Math.round(lon * 10), Math.round(lat * 10)];
    if (out.length && nx === x && ny === y) continue;
    out.push(nx - x, ny - y);
    [x, y] = [nx, ny];
  }
  return out;
}

/** Antarctica has no broadcasters and a seam along the date line. */
const inhabited = (ring: Ring) => ring.some(([, lat]) => lat > -60);

const land = (await lines("ne_110m_land")).filter(inhabited).map(pack);
const borders = (await lines("ne_110m_admin_0_boundary_lines_land")).map(pack);
const text = `${JSON.stringify({ land, borders })}\n`;
await writeFile(new URL("../src/ui/world.json", import.meta.url), text);
console.log(
  `${land.length} coasts, ${borders.length} borders, ${(text.length / 1024).toFixed(0)} KiB`,
);
