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
  /crime|scam|fraud|\blaws?\b|cultur|lgbt|transport|road|taxi|driv|swim|sea travel|air travel|adoption|surrogacy|outdoor|activit|insurance|passport|visa|drug|alcohol|money|get help|leaving|about |travel advice|hik|trek|wildlife|spiking|beach|local time|british|uk government|^if you|before you|shelter in place|assisted departure|dual national|help from|support/i;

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
        !sentence.startsWith("(") &&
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

const warningLine = /^(?:the )?FCDO (?:now |also |currently |continues to |still )*advises? against/i;
const mostWarnings = 5;

/**
 * Every sentence in which the Foreign Office advises against travel. Leaving one out could put someone in danger, so when
 * there are too many to show, or one can't be read in full, the result says there is more.
 */
function warningsFrom(parts: Section[], country: string, alerts: string[]) {
  const found: string[] = [];
  parts.forEach((section, at) => {
    section.blocks.forEach((block, index) => {
      if (block.kind !== "p" || !warningLine.test(block.text)) return;
      let text = block.text;
      if (/:$/.test(text)) {
        const places: string[] = [];
        for (const next of section.blocks.slice(index + 1)) {
          if (next.kind !== "li") break;
          places.push(next.text);
        }
        // Sometimes the places are listed under smaller headings that also end in a colon.
        for (let next = at + 1; !places.length && parts[next]?.heading.endsWith(":"); next += 1) {
          for (let part = next; parts[part]?.heading.endsWith(":"); part += 1) {
            const under = parts[part].blocks.filter(({ kind }) => kind === "li").map(({ text: place }) => place);
            const heading = parts[part].heading.slice(0, -1);
            if (under.length) places.push(`${under.join(", ")} (${heading[0].toLowerCase()}${heading.slice(1)})`);
          }
        }
        const shown = places.slice(0, 8).map((place) => (sentences(place)[0] ?? place).replace(/[.;,]$/, ""));
        const rest = places.length - shown.length;
        text = shown.length
          ? `${text.slice(0, -1).replace(/ (?:to )?the following (regions|areas|parts|states|provinces|places)/i, (whole, kind) => (/^ to/i.test(whole) ? ` to these ${kind}` : ` these ${kind}`))}: ${shown.join("; ")}${rest > 0 ? `; and ${rest} more ${rest === 1 ? "area" : "areas"}` : ""}.`
          : `${text.slice(0, -1)}. The full advice lists them.`;
      } else {
        text = sentences(text).filter((one, order) => order === 0 || (!instruction.test(one) && !/\b(we|our|you|your|consular|embassy)\b/i.test(one))).slice(0, 2).join(" ");
        if (!/[.!?]$/.test(text)) text += ".";
      }
      text = named(text).replace(/; see below\)/, ")");
      if (!found.some((one) => lettersOnly(one) === lettersOnly(text))) found.push(text);
    });
  });
  // When the warning covers the whole country, the places under it add nothing.
  const name = country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const everywhere = country && found.find((text) => new RegExp(`against all travel to (?:the whole of |all of )?(?:the )?${name}(?=[ .,])(?! ?[’'])`, "i").test(text) && !/except|other than/i.test(sentences(text)[0]));
  if (everywhere) return [everywhere];
  if (!found.length && alerts.length) return ["The UK Foreign Office advises against travel to at least part of this country. Read the full advice before making any plans."];
  return found.length > mostWarnings ? [...found.slice(0, mostWarnings), "It also advises against travel to other areas. Read the full advice before making any plans."] : found;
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
    details?: { country?: { name?: string }; alert_status?: string[]; parts?: { slug: string; body: string }[]; change_history?: { note?: string; public_timestamp?: string }[]; updated_at?: string };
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
      if (!relevant(section) || /^global |travel impacts|:$/i.test(section.heading)) continue;
      const text = describing(section.blocks, { about });
      if (text) found.push({ heading: /^$|advises? against/i.test(section.heading) ? whole : section.heading, text });
    }
    return found;
  };
  const onTopic = ({ heading, parent }: Section) => topics.test(heading) || (topics.test(parent) && !offTopic.test(heading));
  const warnings = body("warnings-and-insurance");
  const gathered = [
    ...notes(warnings, (section) => !offTopic.test(section.heading) || (topics.test(section.heading) && !/british|^if you|support/i.test(section.heading)), 3),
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
    warnings: warningsFrom(warnings, page.details?.country?.name ?? "", page.details?.alert_status ?? []),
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
