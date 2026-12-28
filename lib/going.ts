import "server-only";
import { type Country, faithOf, religiousFreedom } from "./countries";
import type { Nation } from "./nations";
import type { Advice } from "./travel-advice";

export type Sender = { name: string; url: string; note: string };

const latinAmerica = new Set([
  "argentina", "bolivia", "brazil", "chile", "colombia", "costa-rica", "cuba", "dominican-republic", "ecuador", "el-salvador", "guatemala", "haiti",
  "honduras", "mexico", "nicaragua", "panama", "paraguay", "peru", "uruguay", "venezuela",
]);

/** Organizations that say they work in the region. Each page was read on December 28, 2026. Whether they are in this country is for them to say. */
export function sendersFor(nation: Nation, country: Country): Sender[] {
  const senders: Sender[] = [];
  if (country.region === "Africa") senders.push({ name: "Africa Inland Mission", url: "https://aimint.org/", note: "Works in more than 20 African nations." });
  if (country.region === "East Asia") senders.push({ name: "OMF", url: "https://omf.org/get-involved/serve-in-missions", note: "Works among the peoples of East Asia." });
  if (country.region === "Europe") senders.push({ name: "ECM", url: "https://www.ecmi.org/en/getting-started", note: "Plants churches across Europe." });
  if (latinAmerica.has(nation.slug)) senders.push({ name: "Latin Link", url: "https://latinlink.org/opportunities/", note: "Sends people to and from Latin America, for short and long terms." });
  if (faithOf(country.religions).muslim >= 20) senders.push({ name: "Frontiers USA", url: "https://frontiersusa.org/start", note: "Sends teams to Muslim peoples." });
  senders.push({ name: "Pioneers", url: "https://pioneers.org/start", note: "Works in more than 100 countries, mainly where there are few or no churches." });
  return senders;
}

/** Places where a careless visitor could put local Christians, or themselves, in danger. */
export const needsCare = (nation: Nation, advice: Advice | null) =>
  religiousFreedom(nation.slug) !== null || Boolean(advice?.warnings.some((text) => /against all travel/i.test(text)));
