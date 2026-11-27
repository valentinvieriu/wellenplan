// The default IonospherePort: the rule-of-thumb model in domain/propagation.ts
// (day/night path, foF2 curve scaled by solar flux, MUF, absorption, skip zone).
// A future adapter can prepare() real ionosonde data and score with it.

import type { IonospherePort } from "../../ports/index.ts";
import { predictPath } from "../../domain/propagation.ts";

export function heuristicIonosphere(): IonospherePort {
  return {
    id: "heuristic",
    meta: {
      name: "Heuristic day/night model",
      url: "/guide/how-we-calculate",
      licence: "Part of this project",
    },
    async prepare({ place, conditions }) {
      return (q) =>
        predictPath({
          khz: q.khz,
          tx: q.tx,
          rx: { ...place, lat: q.rx.lat, lon: q.rx.lon },
          at: q.at,
          conditions,
          targetCode: q.targetTags?.[0],
          days:
            q.status === "irregular"
              ? "irr"
              : q.status === "test"
                ? "test"
                : q.status === "tentative"
                  ? "tent"
                  : "",
          lastHeard: q.lastHeard,
        });
    },
  };
}
