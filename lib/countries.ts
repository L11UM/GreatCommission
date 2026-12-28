import "server-only";
import records from "./data/countries.json";

export type Figure = { value: number; year: string | null };
export type Country = {
  /** Three-letter country code, in lower case. */
  code: string;
  region: string;
  background: string[];
  capital: string;
  population: Figure;
  languages: string;
  religions: string | null;
  peoples: string;
  cities: { name: string; people: number }[];
  medianAge: Figure;
  under15: Figure;
  over65: Figure;
  literacy: Figure | null;
  literacyMen: Figure | null;
  literacyWomen: Figure | null;
  poverty: Figure | null;
  youthUnemployment: Figure | null;
  infantDeaths: Figure;
  underweight: Figure | null;
  childMarriage: Figure | null;
  unsafeWater: Figure | null;
  refugees: Figure | null;
  displaced: Figure | null;
  stateless: Figure | null;
  trafficking: string | null;
};

export const countries = records as Record<string, Country>;

export const factbook = {
  name: "The World Factbook",
  url: "https://github.com/factbook/factbook.json",
};

/** "9,321,000" reads as "9.3 million", "231,000" as "231,000". */
export function people(count: number) {
  if (count >= 1e9) return `${Number((count / 1e9).toFixed(2))} billion`;
  if (count >= 1e6) return `${Number((count / 1e6).toFixed(1))} million`;
  if (count >= 10_000) return (Math.round(count / 1000) * 1000).toLocaleString("en-US");
  return count.toLocaleString("en-US");
}

/** The parts of a list, split at commas and semicolons that are outside brackets. */
function parts(text: string) {
  const result: string[] = [];
  let depth = 0;
  let current = "";
  for (const letter of text) {
    if (letter === "(") depth += 1;
    if (letter === ")") depth -= 1;
    if (depth === 0 && (letter === "," || letter === ";")) {
      result.push(current.trim());
      current = "";
    } else current += letter;
  }
  return [...result, current.trim()].filter(Boolean);
}

const notAName = /^(others?|unspecified|unknown|undeclared|no |none|not |mixed|people from|foreign|non-|two |multi|remaining|and others|various|minor)|other|unspecified|ancestry|\bethnic|descent/i;

/** Names from "Kinh (Viet) 85.3%, Tay 1.9%, …", largest first as the Factbook lists them. */
export function groupsOf(text: string) {
  return parts(text)
    .map((part) => ({ name: part.replace(/\([^)]*\)/g, " ").replace(/[<>~]?\s*[\d.,]+(?:\s*[-–]\s*[\d.]+)?\s*%.*$/, "").replace(/\s+/g, " ").trim(), share: Number(part.replace(/\([^)]*\)/g, "").match(/([\d.]+)(?:\s*[-–]\s*[\d.]+)?\s*%/)?.[1] ?? NaN) }))
    .filter(({ name, share }) => Number.isFinite(share) && name.length > 1 && name.length < 40 && !notAName.test(name));
}

export type Faith = "Muslim" | "Buddhist" | "Hindu" | "Jewish" | "none" | "Christian" | "mixed";
const faiths: [Faith, RegExp][] = [
  ["Muslim", /muslim|islam/i],
  ["Buddhist", /buddhis/i],
  ["Hindu", /hindu/i],
  ["Jewish", /\bjew/i],
  ["none", /^(none|no religion|unaffiliated|non-religious|atheis|agnostic|irreligious)/i],
  ["Christian", /christian|catholic|protestant|orthodox|evangelical|lutheran|anglican|pentecost|baptist|methodist|adventist|church|presbyterian|congregational|apostolic|reformed|zionist|kimbang/i],
];

/** Which faith the largest number hold, and the share that is Muslim, as far as the Factbook's list shows. */
export function faithOf(religions: string | null): { largest: Faith; muslim: number } {
  if (!religions) return { largest: "mixed", muslim: 0 };
  const totals = new Map<Faith, number>();
  for (const part of parts(religions)) {
    const outside = part.replace(/\([^)]*\)/g, "");
    const share = Number(outside.match(/([\d.]+)(?:\s*[-–]\s*[\d.]+)?\s*%/)?.[1] ?? NaN);
    const faith = faiths.find(([, pattern]) => pattern.test(outside.trim()))?.[0];
    if (faith && Number.isFinite(share)) totals.set(faith, (totals.get(faith) ?? 0) + share);
  }
  if (!totals.size) {
    const first = faiths.map(([faith, pattern]) => [faith, religions.search(pattern)] as const).filter(([, at]) => at >= 0).sort((one, two) => one[1] - two[1])[0];
    return { largest: first?.[0] ?? "mixed", muslim: first?.[0] === "Muslim" ? 90 : 0 };
  }
  const [largest, share] = [...totals].sort((one, two) => two[1] - one[1])[0];
  return { largest: share >= 35 ? largest : "mixed", muslim: totals.get("Muslim") ?? 0 };
}

/**
 * What the US Commission on International Religious Freedom recommended in its 2026 annual report, which covers 2025.
 * These are its recommendations. The State Department decides which countries are designated.
 */
const concern = new Set(["afghanistan", "myanmar", "china", "cuba", "eritrea", "india", "iran", "libya", "nicaragua", "nigeria", "north-korea", "pakistan", "russia", "saudi-arabia", "syria", "tajikistan", "turkmenistan", "vietnam"]);
const watch = new Set(["algeria", "azerbaijan", "egypt", "indonesia", "iraq", "kazakhstan", "kyrgyzstan", "malaysia", "qatar", "turkiye", "uzbekistan"]);
const uscirfNames: Record<string, string> = { myanmar: "burma", turkiye: "turkey" };

export function religiousFreedom(slug: string) {
  if (!concern.has(slug) && !watch.has(slug)) return null;
  const worst = concern.has(slug);
  return {
    fact: `In its 2026 report, the US Commission on International Religious Freedom recommended that this country be ${worst ? "named a “country of particular concern,” the most serious level," : "placed on a Special Watch List"} for violations of religious freedom.`,
    url: `https://www.uscirf.gov/countries/${uscirfNames[slug] ?? slug}`,
  };
}
