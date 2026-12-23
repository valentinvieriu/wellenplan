// What the assistant looked up for an answer, in one plain line.

export interface Step {
  readonly id: string;
  readonly name: string;
  readonly input: unknown;
  output?: unknown;
  error?: string;
  done: boolean;
}

const field = (v: unknown, key: string): unknown =>
  typeof v === "object" && v !== null ? (v as Record<string, unknown>)[key] : undefined;

const ABOUT: Readonly<Record<string, string>> = {
  place: "your place",
  weather: "the weather",
  space_weather: "the solar conditions",
};

const andList = (parts: readonly string[]): string =>
  parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;

const plural = (n: number, one: string): string => `${n} ${n === 1 ? one : `${one}s`}`;

const aboutOf = (s: Step): string[] => {
  const about = field(s.input, "about");
  return Array.isArray(about) ? about.flatMap((x) => ABOUT[String(x)] ?? []) : ["the conditions"];
};

const rowIds = (s: Step): string[] => {
  const rows = field(s.output, "candidates");
  return Array.isArray(rows) ? rows.map((r) => String(field(r, "id"))) : [];
};

/** The status line while a tool runs. */
export const doing = (tool: string): string =>
  ({
    get_conditions: "Checking the conditions",
    list_candidates: "Looking through the schedule",
    get_broadcast: "Reading about the broadcast",
    show_picks: "Choosing stations",
    get_radio_tips: "Looking up radio tips",
  })[tool] ?? "Looking things up";

/** One step in the opened list. */
export const stepLabel = (s: Step): string => {
  if (s.error) return `${doing(s.name)}: failed`;
  if (!s.done) return doing(s.name);
  switch (s.name) {
    case "get_conditions":
      return `Checked ${andList(aboutOf(s))}`;
    case "list_candidates":
      return `Looked up ${plural(rowIds(s).length, "broadcast")}`;
    case "get_broadcast":
      return "Read the details of a broadcast";
    case "show_picks":
      return `Chose ${plural(Number(field(s.output, "shown")) || 0, "station")}`;
    case "get_radio_tips":
      return "Looked up radio tips";
    default:
      return s.name.replaceAll("_", " ");
  }
};

/** "Checked your place, the weather and 40 broadcasts": all finished steps in one line. */
export const stepsSummary = (steps: readonly Step[]): string => {
  const ok = steps.filter((s) => s.done && !s.error);
  const named = (name: string) => ok.filter((s) => s.name === name);
  const listed = new Set(named("list_candidates").flatMap(rowIds)).size;
  const read = named("get_broadcast").length;
  const checked = [
    ...new Set(named("get_conditions").flatMap(aboutOf)),
    ...(listed > 0 ? [plural(listed, "broadcast")] : []),
    ...(read > 0 ? [`the details of ${plural(read, "broadcast")}`] : []),
    ...(named("get_radio_tips").length > 0 ? ["the radio tips"] : []),
  ];
  const failed = steps.filter((s) => s.error).length;
  return [
    checked.length > 0 ? `Checked ${andList(checked)}` : "Looked things up",
    ...(failed > 0 ? [`${plural(failed, "step")} failed`] : []),
  ].join(", ");
};
