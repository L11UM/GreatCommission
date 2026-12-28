/**
 * Reads the UK Foreign Office's travel advice, which GOV.UK publishes through an open API under the Open Government
 * Licence. The advice is written for travelers. This keeps the sentences that describe the country and drops the ones
 * that tell a visitor what to do, so nothing here is written or reworded by GCN beyond shortening.
 */
export type Note = { heading: string; text: string };
export type Advice = {
  url: string;
  updated: string;
  /** Sentences in which the Foreign Office advises against travel. Empty when it doesn't. */
  warnings: string[];
  situation: Note[];
  changes: { date: string; text: string }[];
};

/** GOV.UK's page names, where they differ from ours. Checked against its list on December 28, 2026. */
const govukSlugs: Record<string, string | null> = {
  bahamas: "the-bahamas",
  "cabo-verde": "cape-verde",
  gambia: "the-gambia",
  micronesia: "federated-states-of-micronesia",
  nauru: "naoero",
  "saint-kitts-and-nevis": "st-kitts-and-nevis",
  "saint-lucia": "st-lucia",
  "saint-vincent-and-the-grenadines": "st-vincent-and-the-grenadines",
  turkiye: "turkey",
  "united-states": "usa",
  "united-kingdom": null,
};

export function adviceSlug(slug: string) {
  return slug in govukSlugs ? govukSlugs[slug] : slug;
}

const whole = "The country as a whole";

const topics =
  /terroris|politic|protest|demonstration|conflict|military|\bwar\b|kidnap|unrest|violence|tension|security situation|strike|curfew|election|emergency|coup|disaster|weather|flood|earthquake|volcan|cyclone|hurricane|typhoon|tsunami|drought|landmine|piracy|insurgen|outbreak|cholera|ebola|mpox|armed/i;
const offTopic =
  /crime|scam|fraud|\blaws?\b|cultur|lgbt|transport|road|taxi|driv|swim|sea travel|air travel|adoption|surrogacy|outdoor|activit|insurance|passport|visa|drug|alcohol|money|get help|leaving|about |travel advice|hik|trek|wildlife|spiking|beach|local time/i;

/** Advice to a visitor, or about British people, rather than a description of the country. */
const advice =
  /\b(you|your|you’re|you'll|british|fcdo|foreign office|gov\.uk|embassy|high commission|travell?ers?|tourists?|visitors?|holiday|passport|insurance|uk|we|our|consular|website|advice|instructions|follow)\b/i;
const instruction =
  /^(always|also|allow|arrange|ask|avoid|be|before|beware|call|carry|check|consider|contact|do|don[’']t|during|exercise|familiari[sz]e|find|follow|get|if|in the event|keep|know|learn|leave|listen|look|make|monitor|never|note|observe|plan|prepare|read|register|remain|remember|report|see|seek|sign|slow|stay|take|tell|try|use|vary|watch|when|where possible|for more|more information|sources of)\b/i;
const vague = /globally|dates vary|such as:|including:|:$|could be indiscriminate|disrupt/i;
/** Where the Foreign Office says only that something is possible, quoting the rest of the section would overstate it. */
const onlyPossible = /(?:can(?:not|[’']?t| not) be ruled out|no (?:recent )?history of terroris|unlikely)/i;
const refersBack = /^(however|but|it|its|they|their|these|those|this|that|such|some of these|others|also|as a result|therefore|although)\b/i;

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”" };
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (whole, name) => entities[name] ?? whole)
    .replace(/\s+/g, " ")
    .trim();

type Section = { heading: string; parent: string; blocks: { kind: "p" | "li"; text: string }[] };
function sections(html: string): Section[] {
  const result: Section[] = [{ heading: "", parent: "", blocks: [] }];
  let parent = "";
  for (const [, tag, inner] of html.matchAll(/<(h2|h3|p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    const text = plain(inner);
    if (!text) continue;
    if (tag === "h2" || tag === "h3") {
      if (tag === "h2") parent = text;
      result.push({ heading: text, parent, blocks: [] });
    } else {
      result.at(-1)!.blocks.push({ kind: tag as "p" | "li", text });
    }
  }
  return result;
}

const sentences = (text: string) => text.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]*(?:\s|$)/g)?.map((one) => one.trim()).filter(Boolean) ?? [];
const named = (text: string) => text.replace(/^(?:The )?FCDO\b/, "The UK Foreign Office").replace(/\b(?:the )?FCDO\b/g, "the UK Foreign Office");
const lettersOnly = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "");

/** The sentences in a section that describe the country, up to a limit. */
export function describing(blocks: Section["blocks"], { limit = 340, about }: { limit?: number; about?: RegExp } = {}) {
  if (blocks.some((block) => onlyPossible.test(block.text))) return "";
  const kept: string[] = [];
  let length = 0;
  for (const block of blocks) {
    if (block.kind === "li") continue;
    let previousKept = false;
    // The Foreign Office's warning boxes are often one sentence without a full stop.
    for (const sentence of sentences(/[.!?:;]$/.test(block.text) ? block.text : `${block.text}.`)) {
      const wanted =
        sentence.length > 25 &&
        !advice.test(sentence) &&
        !instruction.test(sentence) &&
        !vague.test(sentence) &&
        (!about || about.test(sentence)) &&
        (previousKept || !refersBack.test(sentence));
      previousKept = false;
      if (!wanted) continue;
      if (length + sentence.length > limit && kept.length) return kept.join(" ");
      kept.push(sentence);
      length += sentence.length;
      previousKept = true;
    }
  }
  return kept.join(" ");
}

/** "Advises against all travel to:" followed by a list becomes one sentence. */
function warningsFrom(parts: Section[]) {
  const found: string[] = [];
  for (const section of parts) {
    if (/insurance|about /i.test(section.heading)) continue;
    const { blocks } = section;
    blocks.forEach((block, index) => {
      if (block.kind !== "p" || !/advises? against/i.test(block.text) || /if you|insurance could be/i.test(block.text)) return;
      let text = block.text;
      if (/:$/.test(text)) {
        const places: string[] = [];
        for (let next = index + 1; blocks[next]?.kind === "li"; next += 1) places.push(blocks[next].text.replace(/[.;,]$/, ""));
        if (!places.length) return;
        const shown = places.slice(0, 6);
        const rest = places.length - shown.length;
        text = `${text.slice(0, -1)} ${shown.join("; ")}${rest > 0 ? `; and ${rest} other ${rest === 1 ? "area" : "areas"}` : ""}.`;
      }
      text = named(sentences(text).filter((one, order) => !instruction.test(one) && (order === 0 || !/\b(we|our|you|your|consular|embassy)\b/i.test(one))).slice(0, 2).join(" "));
      if (text && !found.some((one) => lettersOnly(one) === lettersOnly(text))) found.push(text);
    });
  }
  // The whole-country warning says everything, so the places under it are not repeated.
  const whole = found.find((text) => /against all travel to (?:the whole of )?[^;:]*(?:because|due|\.)/i.test(text) && !/(part|border|within|area|region|state|province)s?\b/i.test(text.split(/because|due|\./i)[0]));
  if (whole) return [whole];
  return found.length > 4 ? [...found.slice(0, 4), "It also advises against travel to other areas. Read the full advice before making any plans."] : found;
}

const news =
  /now advis|no longer advis|outbreak|ebola|cholera|mpox|election|protest|demonstration|curfew|state of emergency|conflict|ceasefire|attack|air ?strike|drone|missile|military|earthquake|flood|cyclone|hurricane|typhoon|volcan|eruption|wildfire|unrest|violence|coup\b|clashes|evacuat|famine|drought/i;
const routine = /^(removal|removed|this travel advice has been|this page has been|this section)|dual national|passport|visa|vaccin|adoption|insurance|fertility|editorial|screening/i;

function changesFrom(history: { note?: string; public_timestamp?: string }[], now: Date) {
  const oldest = new Date(now);
  oldest.setUTCMonth(oldest.getUTCMonth() - 9);
  const seen = new Set<string>();
  const changes: Advice["changes"] = [];
  for (const { note, public_timestamp: date } of history) {
    if (!note || !date || new Date(date) < oldest) continue;
    const text = sentences(plain(note).replace(/\s*\((?:see |under )?[‘'’"“][^)]*\)|\s*\([^)]*\b(?:page|pages|section)\b[^)]*\)/gi, ""))
      .filter((one) => news.test(one) && !routine.test(one) && !/continues? to advise/i.test(one))
      .map((one) => one.replace(/^(?:addition of|new|updated) information that (\w)/i, (_, first: string) => first.toUpperCase()).replace(/^updated that (\w)/i, (_, first: string) => first.toUpperCase()))
      .slice(0, 2)
      .join(" ")
      .replace(/\babout on\b/g, "about")
      .replace(/\s+([.,])/g, "$1");
    if (!text || seen.has(lettersOnly(text))) continue;
    seen.add(lettersOnly(text));
    changes.push({ date, text: named(/[.!?]$/.test(text) ? text : `${text}.`) });
    if (changes.length === 4) break;
  }
  return changes;
}

export function readAdvice(data: unknown, now = new Date()): Advice | null {
  const page = data as {
    base_path?: string;
    public_updated_at?: string;
    details?: { parts?: { slug: string; body: string }[]; change_history?: { note?: string; public_timestamp?: string }[]; updated_at?: string };
  };
  const parts = page?.details?.parts;
  if (!page.base_path || !Array.isArray(parts)) return null;
  const body = (slug: string) => sections(parts.find((part) => part.slug === slug)?.body ?? "");
  const history = page.details?.change_history ?? [];

  const notes = (list: Section[], relevant: (section: Section) => boolean, most: number, about?: RegExp) => {
    const found: Note[] = [];
    for (const section of list) {
      if (found.length === most) break;
      // Notices that GOV.UK puts on many countries at once say nothing about this one.
      if (!relevant(section) || /^(global|regional) |travel impacts/i.test(section.heading)) continue;
      const text = describing(section.blocks, { about });
      if (text) found.push({ heading: /^$|advises? against/i.test(section.heading) ? whole : section.heading, text });
    }
    return found;
  };
  const onTopic = ({ heading, parent }: Section) => topics.test(heading) || (topics.test(parent) && !offTopic.test(heading));
  const warnings = body("warnings-and-insurance");
  const gathered = [
    ...notes(warnings, (section) => !offTopic.test(section.heading) || topics.test(section.heading), 2),
    ...notes(body("safety-and-security"), onTopic, 4),
    // Gangs and armed groups are often filed under crime, among advice about pickpockets.
    ...notes(body("safety-and-security"), ({ heading, parent }) => /crime|gang/i.test(`${parent} ${heading}`) && !/scam|fraud|drug/i.test(heading), 1, /\bgangs?\b|armed group|cartel|homicide|murder rate/i),
    ...notes(body("regional-risks"), (section) => !offTopic.test(section.heading), 4),
    ...notes(body("health"), ({ heading }) => /outbreak|cholera|ebola|mpox|polio|marburg/i.test(heading), 1),
  ];
  const seen = new Set<string>();
  const situation = gathered.filter(({ text }) => !seen.has(lettersOnly(text)) && seen.add(lettersOnly(text)))
    .sort((one, two) => Number(two.heading === whole) - Number(one.heading === whole))
    .slice(0, 7);

  return {
    url: `https://www.gov.uk${page.base_path}`,
    updated: history[0]?.public_timestamp ?? page.public_updated_at ?? "",
    warnings: warningsFrom(warnings),
    situation,
    changes: changesFrom(history, now),
  };
}

/** Null when there is no UK advice for the country, or it couldn't be read just now. */
export async function travelAdvice(nationSlug: string): Promise<Advice | null> {
  const slug = adviceSlug(nationSlug);
  if (!slug) return null;
  try {
    const response = await fetch(`https://www.gov.uk/api/content/foreign-travel-advice/${slug}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(6000),
    });
    return response.ok ? readAdvice(await response.json()) : null;
  } catch {
    return null;
  }
}
