// What kind of transmission an EiBi row is. EiBi's README flags utility
// stations with a persistence code of 90 or more, but whole seasons leave the
// flag out (B26 has none), so the station name decides when it is missing.
// The names were checked against every station of the B26 file.
import type { ServiceKind } from "../../../domain/types.ts";

/** Persistence 90 and up: "90 plus the above = Utility station". */
const UTILITY_FLAG = 90;

/** The persistence code without the utility flag. */
export const basePersistence = (code: number): number => code % UTILITY_FLAG;

const JAMMER = /\bJamm(?:er|ing)\b/u;
const DIGITAL = /\b(?:DIGITAL|DRM)\b/u;

const UTILITY: readonly RegExp[] = [
  // Weather, fax and teletype.
  /Volmet|\bMet(?:eo)?\b|Meterolog|Weather Bureau|\bWx\b|\bFax\b|RTTY|\bFSK\b|NAVTEX|^DWD /u,
  // Navies, coast guards, rescue, air forces.
  /\bNavy\b|\bNy USB|Coast ?g(?:uar)?d|\bUSCG\b|Rescue|Air Force|Military|Ejercito del Aire/u,
  // Number stations, markers and data links.
  /Numbers|^The (?:Buzzer|Squeaky Wheel)$|HF Trading|RFID|Teleswitch/u,
  // Coast and aeronautical radio, by service name, call sign or place.
  /Aeradio|\bIAR$|^CROSS |Kystradio|Maritime|Marine R\.|Bermuda Harbor|Duyen Hai/u,
  /^(?:CB[AMPV]|EAO|KFS|KLB|KLN|KPH|LZW|OSU|SVO|TAH|V(?:AJ|C[FOPS]|FF|M[CW]|OJ)|WLO|XS[GQV]|ZSC) /u,
  /^(?:Arrecife|Auckland|Ben Thuy|Bjørnøya|Bodo|Brisbane|Cabo de Gata|Cabo la Nao|Ca Mau|Can Tho|Chennai|Colombo|Coruña|Da Nang|Dakar|Delhi|Gander|Hai Phong|Ho Chi Minh City|Hon Gai|Hue|Iceland|Kien Giang|Kolkata|Las Palmas|Lyngby|Mogadishu|Mong Cai|Mumbai|Nadi|Naha|New York|Nha Trang|Olimpia|Phan Rang|Phan Tiet|Phu Yen|Piarco|Quy Nhon|Reykjavik|San Francisco|Santa Maria|Seychelles|Stockholm|Tahiti|Tokyo|Valencia|Valentia|Vung Tau) (?:Radio\b|R\.|Control$)/u,
];

/** Undefined for an ordinary broadcast. */
export function serviceOf(station: string, persistence = 0): ServiceKind | undefined {
  if (JAMMER.test(station)) return "jammer";
  if (DIGITAL.test(station)) return "digital";
  if (persistence >= UTILITY_FLAG || UTILITY.some((re) => re.test(station))) return "utility";
  return undefined;
}
