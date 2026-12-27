import { zonedToUtc } from "./time";

// Holiday season: snow, Santa and a personal greeting for everyone on the team.
// It switches itself on and off by date (company time), so nothing has to be removed when it ends.

export const FESTIVE_FROM = zonedToUtc(2026, 12, 20, 0, 0);
/** First moment after the season: 3 January is the last festive day. */
export const FESTIVE_UNTIL = zonedToUtc(2027, 1, 4, 0, 0);
const NEW_YEAR = zonedToUtc(2027, 1, 1, 0, 0);

/** Each part of the season has its own greeting, shown once per person. */
export type FestivePart = "christmas-2026" | "new-year-2027";

export function festivePart(now: Date): FestivePart | null {
  if (now < FESTIVE_FROM || now >= FESTIVE_UNTIL) return null;
  return now < NEW_YEAR ? "christmas-2026" : "new-year-2027";
}

export type Craft =
  | "admin" | "account" | "performance_lead" | "production_lead" | "social" | "external"
  | "writing" | "filming" | "editing" | "design" | "ads" | "general";

const CRAFT_WORDS: [Craft, RegExp][] = [
  ["editing", /edit|montage|motion/i],
  ["filming", /film|shoot|camera|video ?graph|photo/i],
  ["design", /design|graphic|static/i],
  ["writing", /script|content|copy|writ|brief/i],
  ["ads", /media ?buy|performance|\bads?\b|campaign/i],
];
const craftOf = (text: string | null | undefined) => (text ? CRAFT_WORDS.find(([, re]) => re.test(text))?.[0] ?? null : null);

/** What someone does: their role, else their job title, else the step they work on most, else their department. */
export function pickCraft(p: { role: string; title?: string | null; departmentKey?: string | null; steps?: string[] }): Craft {
  const byRole: Record<string, Craft> = {
    ADMIN: "admin", ACCOUNT_MANAGER: "account", PERFORMANCE_MANAGER: "performance_lead", PRODUCTION_MANAGER: "production_lead",
    SOCIAL_MEDIA_SPECIALIST: "social", EXTERNAL: "external",
  };
  if (byRole[p.role]) return byRole[p.role]!;
  const titled = craftOf(p.title);
  if (titled) return titled;
  const tally = new Map<Craft, number>();
  for (const s of p.steps ?? []) { const c = craftOf(s); if (c) tally.set(c, (tally.get(c) ?? 0) + 1); }
  const most = [...tally].sort((a, b) => b[1] - a[1])[0]?.[0];
  return most ?? (p.departmentKey === "PERFORMANCE" ? "ads" : "general");
}

const CHRISTMAS: Record<Craft, [body: string, wish: string]> = {
  admin: ["You keep the whole workshop running: every client, every team, every deadline. Santa manages one delivery a year. You do it every week.", "A calm inbox and a team that makes you proud."],
  account: ["You turn “can we have it tomorrow?” into a plan that works, and you keep clients smiling along the way. Santa could use an account manager like you.", "Clear briefs, quick approvals and happy clients."],
  performance_lead: ["You find the story in the numbers and point the team where it counts. Even Santa checks his list twice. You check yours all day.", "Low costs, high returns and charts that only climb."],
  production_lead: ["Shoots, edits, handovers: you make a hundred moving parts look easy. The elves would love your schedule.", "Smooth shoots and files that arrive on time."],
  social: ["You give every brand its voice and every grid its rhythm. The feeds look better because you look after them.", "Full grids, kind comments and posts that take off."],
  external: ["Thank you for the care you put into every piece you deliver. It shows, and it's appreciated.", "Good projects, easy deadlines and time to rest."],
  writing: ["It all starts with your words. Before the camera rolls or a design opens, you've already found the idea.", "Hooks that land first time and no blank pages."],
  filming: ["You find the light, hold the frame and catch the moment everyone else would have missed.", "Golden light, charged batteries and one-take wonders."],
  editing: ["You take hours of footage and find the thirty seconds people remember. That's its own kind of Christmas magic.", "Fast renders, clean timelines and “final” that really is final."],
  design: ["You make people stop scrolling. Every color, every pixel, every “make the logo bigger” handled with style.", "First-round approvals and fonts that always load."],
  ads: ["You turn budgets into results and tests into answers. Every great campaign has you somewhere behind it.", "Winning ads and a cost per result that melts like snow."],
  general: ["The work that goes out looks good because of people like you. Thank you for the effort, the ideas and the good mood.", "Lighter days, good news and a warm cup of something."],
};

const NEW_YEAR_BODY: Record<Craft, string> = {
  admin: "A fresh year, a great team and plenty of growth ahead. Thank you for leading the way.",
  account: "New briefs, new wins and clients who are lucky to have you. Here's to a year of great projects.",
  performance_lead: "The dashboard is fresh and the targets are yours to beat. Lead the way.",
  production_lead: "A clean calendar and a team ready to roll. Let's make this year's best work.",
  social: "Twelve new months of grids to fill. We can't wait to see what you post first.",
  external: "Thank you for being part of the work. Wishing you a year of good projects and good health.",
  writing: "A blank page has never looked so good. This year's best ideas are waiting for you to write them.",
  filming: "A new year, a new set of stories to catch on camera. Lights are ready when you are.",
  editing: "New year, new timeline. The best cut of your career might be this one.",
  design: "A fresh canvas, 365 days wide. Go make something people can't scroll past.",
  ads: "New budgets, new tests, new records. Let's see what you break this year.",
  general: "A new year and a clean start. We're glad you're here for it.",
};

/** "Maram Fahmy" → "Maram"; shared accounts ("Production Team") keep their whole name. */
export const greetingName = (name: string) => (/\bteam$/i.test(name.trim()) ? name.trim() : name.trim().split(/\s+/)[0] || "there");

export type FestiveMessage = { part: FestivePart; name: string; title: string; body: string; wish: string; stat: { value: number; label: string } | null; until: string };

export function festiveMessage(part: FestivePart, name: string, craft: Craft, stat: FestiveMessage["stat"] = null): FestiveMessage {
  const [body, wish] = CHRISTMAS[craft];
  const newYear = part === "new-year-2027";
  return {
    part, name: greetingName(name), title: newYear ? "Happy New Year" : "Merry Christmas",
    body: newYear ? NEW_YEAR_BODY[craft] : body, wish, stat, until: FESTIVE_UNTIL.toISOString(),
  };
}
