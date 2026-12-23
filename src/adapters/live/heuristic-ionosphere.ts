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
      url: "/planner/how-we-calculate",
      licence: "Part of this project",
    },
    async prepare({ conditions }) {
      return (q) =>
        predictPath({
          khz: q.khz,
          tx: q.tx,
          rx: q.rx,
          at: q.at,
          conditions,
          targetTags: q.targetTags,
          status: q.status,
          lastHeard: q.lastHeard,
          powerKw: q.powerKw,
          beam: q.beam,
        });
    },
  };
}
