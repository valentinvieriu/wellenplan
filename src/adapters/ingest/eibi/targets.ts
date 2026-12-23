// Region tags for EiBi target codes: [code, parent regions...]. The runtime
// matches these against the region's targetTags ("Eu", "CEu", "WEu", "D"), so
// "beamed at Europe" works for a country code like AUT as well as for "CEu".
// Codes not listed get [code] only.

const CEU = ["Eu", "CEu"];
const WEU = ["Eu", "WEu"];
const NEU = ["Eu", "NEu"];
const SEU = ["Eu", "SEu"];
const EEU = ["Eu", "EEu"];

const parents: Record<string, readonly string[]> = {
  // Europe
  Eu: [],
  CEu: CEU.slice(0, 1),
  WEu: WEU.slice(0, 1),
  NEu: NEU.slice(0, 1),
  SEu: SEU.slice(0, 1),
  EEu: EEU.slice(0, 1),
  SEE: SEU.slice(0, 1),
  // Countries in Central Europe
  D: CEU,
  AUT: CEU,
  SUI: CEU,
  CZE: CEU,
  SVK: CEU,
  POL: CEU,
  HNG: CEU,
  SVN: CEU,
  LIE: CEU,
  // Western Europe
  F: WEU,
  G: WEU,
  B: [], // Brazil in EiBi, not Belgium (BEL)
  BEL: WEU,
  HOL: WEU,
  LUX: WEU,
  IRL: WEU,
  MCO: WEU,
  // Northern Europe
  DNK: NEU,
  NOR: NEU,
  SWE: NEU,
  FIN: NEU,
  ISL: NEU,
  EST: NEU,
  LVA: NEU,
  LTU: NEU,
  // Southern Europe and the Balkans
  I: SEU,
  E: SEU,
  POR: SEU,
  GRC: SEU,
  MLT: SEU,
  ROU: ["Eu", "SEE"],
  BUL: ["Eu", "SEE"],
  ALB: ["Eu", "SEE"],
  SRB: ["Eu", "SEE"],
  HRV: ["Eu", "SEE"],
  BIH: ["Eu", "SEE"],
  MKD: ["Eu", "SEE"],
  MNE: ["Eu", "SEE"],
  // Eastern Europe
  UKR: EEU,
  BLR: EEU,
  MDA: EEU,
  // Other continents
  NAf: ["Af"],
  WAf: ["Af"],
  CAf: ["Af"],
  EAf: ["Af"],
  SAf: ["Af"],
  CAs: ["As"],
  SAs: ["As"],
  NAs: ["As"],
  SEA: ["As"],
  FE: ["As"],
  NIn: ["As"],
  SIn: ["As"],
  WOc: ["Oc"],
  EOc: ["Oc"],
  SOc: ["Oc"],
  NOc: ["Oc"],
  NAm: ["Am"],
  ENA: ["NAm", "Am"],
  WNA: ["NAm", "Am"],
  CNA: ["NAm", "Am"],
  LAm: ["Am"],
  SAm: ["Am"],
  CAm: ["Am"],
  Car: ["Am"],
};

/** The tags of a target code: the code itself first, then its parent regions. */
export function targetTags(key: string): string[] {
  if (!key) return [];
  const p = parents[key] ?? [];
  return [key, ...p.filter((t) => t !== key)];
}

const DIRECTION: Record<string, string> = {
  N: "Northern",
  S: "Southern",
  E: "Eastern",
  W: "Western",
  C: "Central",
};

/**
 * The name of a target code. The README lists only some: the others are a
 * direction and a region ("SEu", from its "S.. - South .." line) or a country.
 */
export function targetName(
  code: string,
  codes: {
    readonly targets: Readonly<Record<string, string>>;
    readonly countries: Readonly<Record<string, string>>;
  },
): string | undefined {
  const listed = codes.targets[code];
  if (listed) return listed;
  const m = code.match(/^([NSEWC])([A-Z][a-z]+)$/u);
  const region = m && codes.targets[m[2]]?.replace(/\s*\(.*$/u, "");
  // "North America", but "Northern Africa".
  if (m && region)
    return `${DIRECTION[m[1]]} ${region}`.replace(/^(North|South)ern (?=America)/u, "$1 ");
  return codes.countries[code];
}
