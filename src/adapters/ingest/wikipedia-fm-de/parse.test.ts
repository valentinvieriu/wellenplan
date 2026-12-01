import { describe, it, expect } from "vite-plus/test";
import { parseDms, parseStations, tableRows } from "./parse.ts";

const HTML = `<table class="wikitable sortable"><tbody><tr>
<th>Frequenz in MHz</th><th>Programm</th><th>Bundesland</th><th>Senderstandort</th><th>Koordinaten</th><th>ERP in kW</th><th>Polarisation</th></tr>
<tr><td>87,9</td><td>BAYERN 2</td><td>Bayern</td><td>Ismaning/Sender</td><td>48°15'02 N 11°45'03 O</td><td>25</td><td>horizontal</td></tr>
<tr><td>88,4</td><td><a href="/wiki/Bayern_2">Bayern 2</a></td><td>Bayern</td><td><a href="/w/index.php?title=Ismaning&amp;action=edit&amp;redlink=1" class="new">Ismaning</a>/<a href="/wiki/Sender_Ismaning">Sender</a></td><td>48°15'02 N 11°45'03 O</td><td>25</td><td>horizontal
</td></tr>
<tr><td>93,0</td><td rowspan="2">Antenne X&#91;1&#93; &amp; Co</td><td>Sachsen</td><td>Löbau</td><td>51°05'04 N 14°40'16 O</td><td>0,05</td><td>vertikal</td></tr>
<tr><td>93,2</td><td>Hamburg</td><td>Hafen</td><td>53°31'09" N 10°06'10" O</td><td></td><td>c</td></tr>
<tr><td>99,9</td><td></td><td>Hessen</td><td>Nowhere</td><td></td><td>0</td><td></td></tr>
<tr><td>89,0</td><td>Film-Begleitton</td><td>Bayern</td><td>Autokino</td><td>48°9'47" N 11°41'52" O</td><td></td><td></td></tr>
</tbody></table>`;

describe("parseDms", () => {
  it("handles both quote styles and hemispheres", () => {
    expect(parseDms("48°15'02 N 11°45'03 O")).toEqual({ lat: 48.2506, lon: 11.7508 });
    expect(parseDms(`50°3'20" S 8°44'46" W`)!.lat).toBeLessThan(0);
    expect(parseDms(`50°3'20" S 8°44'46" W`)!.lon).toBeLessThan(0);
    expect(parseDms("unknown")).toBeUndefined();
  });
});

describe("tableRows", () => {
  it("expands rowspan into the following row", () => {
    const rows = tableRows(HTML);
    expect(rows[3]).toHaveLength(7);
    expect(rows[4][1]).toBe("Antenne X & Co");
  });
});

describe("parseStations", () => {
  it("maps rows, drops unusable ones", () => {
    const { stations, skipped } = parseStations(HTML);
    expect(skipped).toBe(2);
    expect(stations).toHaveLength(4);
    expect(stations[1]).toMatchObject({
      mhz: 88.4,
      name: "Bayern 2",
      site: "Ismaning/Sender",
      erpKw: 25,
      polarization: "h",
      region: "Bayern",
      verified: "listed",
      source: "de.wikipedia",
    });
    expect(stations[1].links).toEqual({
      programme: "https://de.wikipedia.org/wiki/Bayern_2",
      site: "https://de.wikipedia.org/wiki/Sender_Ismaning",
    });
    expect(stations[2]).toMatchObject({ erpKw: 0.05, polarization: "v", name: "Antenne X & Co" });
    expect(stations[2].links).toBeUndefined();
    // A row of the same programme and site gets the links, even above the linked one.
    expect(stations[0].links).toEqual(stations[1].links);
  });
});
