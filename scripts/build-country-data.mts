/**
 * Builds lib/data/countries.json from the final edition of the CIA World Factbook, which is in the public domain.
 *
 *   git clone --depth 1 https://github.com/factbook/factbook.json ../factbook.json
 *   npx tsx scripts/build-country-data.mts ../factbook.json
 *
 * The Factbook closed in February 2026, so every figure keeps the year it was published with.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import worldCountries from "world-countries";
import { unMemberStates } from "../lib/nations";
import { slugify } from "../lib/slug";

const root = process.argv[2];
if (!root) throw new Error("Give the path to a copy of factbook.json.");

type Node = { text?: string } & { [key: string]: Node | string | undefined };

const regions: Record<string, string> = {
  africa: "Africa",
  "australia-oceania": "Pacific",
  "central-america-n-caribbean": "Central America and the Caribbean",
  "central-asia": "Central Asia",
  "east-n-southeast-asia": "East Asia",
  europe: "Europe",
  "middle-east": "Middle East",
  "north-america": "North America",
  "south-america": "South America",
  "south-asia": "South Asia",
};

/** Factbook country codes, for the names it spells differently. */
const factbookFiles: Record<string, string> = {
  Bahamas: "bf", "Central African Republic": "ct", Congo: "cf", "Côte d’Ivoire": "iv", "Democratic Republic of the Congo": "cg",
  "Dominican Republic": "dr", Gambia: "ga", Micronesia: "fm", Myanmar: "bm", Türkiye: "tu", "United Arab Emirates": "ae",
};

const files = new Map<string, { region: string; data: Node }>();
const byName = new Map<string, string>();
for (const folder of Object.keys(regions)) {
  for (const file of readdirSync(path.join(root, folder)).filter((name) => name.endsWith(".json"))) {
    const data = JSON.parse(readFileSync(path.join(root, folder, file), "utf8")) as Node;
    const code = file.replace(".json", "");
    files.set(code, { region: regions[folder], data });
    const name = raw(data, "Government", "Country name", "conventional short form");
    if (name) byName.set(name.replace(/;.*/, "").trim(), code);
  }
}

function raw(node: Node, ...keys: string[]): string | null {
  let current: Node | string | undefined = node;
  for (const key of keys) {
    if (!current || typeof current === "string") return null;
    current = current[key];
  }
  const text = typeof current === "object" ? current?.text : undefined;
  return typeof text === "string" && !/^\s*(NA|none|n\/a)\b/i.test(text) ? text : null;
}

const entities: Record<string, string> = {
  lt: "<", gt: ">", amp: "&", quot: '"', nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—",
};
const decode = (text: string) =>
  text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&([a-zA-Z])(acute|grave|circ|uml|tilde|cedil|ring|caron);/g, (_, letter, mark) =>
      (letter + { acute: "\u0301", grave: "\u0300", circ: "\u0302", uml: "\u0308", tilde: "\u0303", cedil: "\u0327", ring: "\u030a", caron: "\u030c" }[mark as "acute"]).normalize("NFC"))
    .replace(/&(\w+);/g, (whole, name) => entities[name] ?? whole);

const tidy = (text: string | null) =>
  text ? decode(text.replace(/<br\s*\/?>|<\/p>/gi, " ").replace(/<\/?[a-z][^>]*>/gi, "")).replace(/\s+/g, " ").trim() || null : null;

/** The Factbook's wording is dated in places. These changes affect names only, never figures. */
const wording: [RegExp, string][] = [
  [/93\/1%/g, "93.1%"],
  [/ \(Hamitic\)/g, ""],
  [/\bMulatto or mixed\b/g, "mixed ancestry"],
  [/\bCreole \(Mulatto\)/g, "Creole"],
  [/\bMulatto\b/g, "mixed African and European ancestry"],
  [/\bPygmy\b/g, "Indigenous forest peoples"],
  [/\bforeigners?\b/g, "people from other countries"],
  [/\btribal languages\b/g, "other local languages"],
  [/\bnative dialects\b/g, "local languages"],
  [/\b(?:traditional\/)?[Aa]nimiste?\b/g, "traditional religion"],
  [/\bancestral, tribal, traditional religion, or other traditional African religions\b/g, "traditional African religions"],
  [/\bpagan worship\b/g, "pagan"],
  [/\bIgbo \(Ibo\)/g, "Igbo"],
  [/\bRANGOON \(Yangon\)/g, "Yangon"],
];
const reword = (text: string | null) => text && wording.reduce((value, [from, to]) => value.replace(from, to), text);

const acronyms = new Set(
  `USSR NATO FLN FIS MPLA UNITA CEPA RPA GDP OPBAT UAE BNP LDC COVID HIV AIDS SFRY SFOR EUFOR FIFA PRK CPP CAR TMC ISIS KMT CCP PRC BRI FARC TRNC DRC ADF
  FDLR EEC EEBC OECD III EPRDF TPLF OLA PDG UNM FRG GDR NPP IMF CNRD CNT USD JCPOA UNSC KRG PLO NARC ASEAN WTO SADC NTC GNC LPA LNA GNU MCP UMNO UNMO
  PPM PNC CNSP TTPI AQIM ECOWAS PAN PRI MORENA USMCA NAFTA FSM WWII MPP FRY PJD RNI RENAMO NLD NUG PDF SWAPO NRPC UML CPN ANZAC ANZUS NGO DPRK KWP ROK TTP COFA
  PNG EDSA RPF OPEC SLPP APC ICU TFG SFG ANC LTTE VHP ABOP SDF CCM NCPO RPT PKK GCC NDC STC UAV MMD BSAC EU UN US UK AU OAS CIS EC EEZ ICC ICJ IS IDP IDPs MDC ZANU PF
  CFA BCE CE AD BC II IV VI VII VIII IX XII XIV XVI AK SAR CSTO SCO EAEU IRA GCHQ ICTY KFOR UNMIK UNIFIL UNDOF UNMISS AMISOM FMLN ARENA FSLN FRELIMO PAIGC ASSK FAST MEC HMS MCAT ECSC COR GPS MOU NASA DPP IDF CNMI PLC MLSTP LRA NRM`.split(/\s+/),
);
/** The Factbook prints surnames in capitals. This sets them in ordinary type and leaves acronyms alone. */
const surnames = (text: string) =>
  text.replace(/(?<![\p{L}.])\p{Lu}{2,}(?:[-'’]\p{Lu}{2,})*(?![\p{L}]|\.\p{Lu})/gu, (word) =>
    word.split("-").some((part) => acronyms.has(part)) ? word : word.toLowerCase().replace(/(^|[-'’])\p{L}/gu, (letter) => letter.toUpperCase()));

const paragraphs = (text: string | null) =>
  (text ?? "").split(/(?:<br\s*\/?>\s*){2,}|<\/p>/i).map((part) => tidy(part)).filter((part): part is string => !!part && !/^note\b/i.test(part)).map(surnames);

/** Entries the Factbook words poorly or at too great a length, rewritten without adding facts. */
const rewritten: Record<string, Partial<Record<"capital" | "peoples", string>>> = {
  "Côte d’Ivoire": { capital: "Yamoussoukro" },
  Eswatini: { capital: "Mbabane and Lobamba" },
  Benin: { capital: "Porto-Novo" },
  Bolivia: { capital: "La Paz and Sucre" },
  Burundi: { capital: "Gitega" },
  Chile: { capital: "Santiago" },
  Maldives: { peoples: "Maldivian, with Sinhalese, Dravidian, Arab, Australasian and African roots" },
  Malta: { peoples: "Maltese" },
  Moldova: { capital: "Chisinau" },
  Myanmar: { capital: "Naypyidaw" },
  Nauru: { capital: "None. Government offices are in Yaren District" },
  "North Korea": { peoples: "Korean, with a small Chinese community and a few ethnic Japanese" },
  "Papua New Guinea": { peoples: "Melanesian, Papuan, Micronesian and Polynesian peoples" },
  "South Africa": { capital: "Pretoria, Cape Town and Bloemfontein" },
  "Sri Lanka": { capital: "Colombo and Sri Jayewardenepura Kotte" },
  Ukraine: { capital: "Kyiv" },
  Vietnam: { capital: "Hanoi" },
  Albania: { capital: "Tirana" },
  Azerbaijan: { capital: "Baku" },
  Cyprus: { capital: "Nicosia" },
  Fiji: { capital: "Suva" },
  Laos: { capital: "Vientiane" },
  Libya: { capital: "Tripoli" },
  Mexico: { capital: "Mexico City" },
  "San Marino": { capital: "San Marino" },
  Serbia: { capital: "Belgrade" },
  Turkmenistan: { capital: "Ashgabat" },
  Uzbekistan: { capital: "Tashkent" },
  Vanuatu: { capital: "Port Vila" },
};

/** "5.253 million HANOI (capital)" becomes a name and a number, largest first. */
function cityList(text: string | null, capital: string | null) {
  const value = reword(tidy(text)?.replace(/\bnote\b.*$/i, "") ?? null);
  if (!value) return [];
  return [...value.matchAll(/(\d[\d.,]*)( million)? ([^,;(]+?)(?: \([^)]*\))*(?=,|;| \(\d{4}|$)/g)]
    .map(([, amount, million, city]) => ({
      name: capital && city.toLowerCase() === capital.toLowerCase() ? capital : city === city.toUpperCase() ? city.toLowerCase().replace(/(^|[\s'’-])\p{L}/gu, (letter) => letter.toUpperCase()).replace(/, D\.c\./, ", D.C.") : city.trim().replace(/-(?:Newark|Long Beach-Santa Ana|Fort Worth)$/, ""),
      people: Math.round(Number(amount.replaceAll(",", "")) * (million ? 1e6 : 1)),
    }))
    .map((city) => ({ ...city, name: city.name.replace(/^Port-Of-Spain$/, "Port of Spain").replace(/^Nur-Sultan$/, "Astana").replace(/ Es /, " es ") }))
    .filter((city) => city.people > 0)
    .sort((one, two) => two.people - one.people)
    .slice(0, 4);
}

/** Drops the editors' notes that trail many entries, and shortens long lists at a natural break. */
function list(text: string | null, limit = 260) {
  let value = reword(tidy(text))?.replace(/;?\s*\(?\b[Nn]ote(?: \d)?\s*(?:[-–—:]).*$/, "").trim() ?? null;
  if (!value) return null;
  if (value.length > limit) {
    const year = value.match(/\((?:[^()]*\d{4}[^()]*)\)\s*$/)?.[0]?.trim();
    const cut = value.slice(0, limit);
    // Never cut inside brackets.
    let end = Math.max(cut.lastIndexOf(", "), cut.lastIndexOf("; "));
    while (end > 0 && (cut.slice(0, end).match(/\(/g)?.length ?? 0) > (cut.slice(0, end).match(/\)/g)?.length ?? 0)) {
      end = Math.max(cut.lastIndexOf(", ", end - 1), cut.lastIndexOf("; ", end - 1));
    }
    value = `${cut.slice(0, end > 0 ? end : limit)}, and others${year ? ` ${year}` : ""}`;
  }
  return value;
}

type Figure = { value: number; year: string | null };
function figure(text: string | null): Figure | null {
  const value = tidy(text);
  // The number is looked for outside brackets, so a year is never mistaken for a figure.
  const match = value?.replace(/\([^)]*\)/g, " ").match(/(-?\d[\d,]*\.?\d*|\.\d+)\s*(million|billion)?/i);
  if (!value || !match) return null;
  const amount = Number(match[1].replaceAll(",", "")) * (/million/i.test(match[2] ?? "") ? 1e6 : /billion/i.test(match[2] ?? "") ? 1e9 : 1);
  return Number.isFinite(amount) ? { value: amount, year: value.match(/\((?:FY)?(\d{4})/)?.[1] ?? null } : null;
}

/** Three-letter codes, used in links to ReliefWeb. */
const isoNames: Record<string, string> = {
  Congo: "Republic of the Congo", "Côte d’Ivoire": "Ivory Coast", "Democratic Republic of the Congo": "DR Congo", "Sao Tome and Principe": "São Tomé and Príncipe",
  "Cabo Verde": "Cape Verde",
};
function isoCode(name: string) {
  const wanted = slugify(isoNames[name] ?? name);
  const found = worldCountries.find((one) => one.unMember && [one.name.common, one.name.official, ...one.altSpellings].some((spelling) => slugify(spelling) === wanted));
  if (!found) throw new Error(`No country code for ${name}`);
  return found.cca3.toLowerCase();
}

const countries: Record<string, unknown> = {};
const problems: string[] = [];
for (const name of unMemberStates) {
  const code = factbookFiles[name] ?? byName.get(name);
  const found = code ? files.get(code) : undefined;
  if (!found) {
    problems.push(name);
    continue;
  }
  const { data, region } = found;
  const people = (...keys: string[]) => raw(data, "People and Society", ...keys);
  const moved = (key: string) => raw(data, "Transnational Issues", "Refugees and internally displaced persons", key);
  // The Factbook dates the whole age table once, on its last row.
  const under15 = figure(people("Age structure", "0-14 years"));
  const over65 = figure(people("Age structure", "65 years and over"));
  countries[slugify(name)] = {
    code: isoCode(name),
    region,
    background: paragraphs(raw(data, "Introduction", "Background")),
    capital: rewritten[name]?.capital ?? list(raw(data, "Government", "Capital", "name"), 90),
    population: figure(people("Population", "total")),
    languages: list(people("Languages", "Languages") ?? people("Languages")),
    religions: list(people("Religions")),
    peoples: rewritten[name]?.peoples ?? list(people("Ethnic groups")),
    cities: cityList(people("Major urban areas - population"), tidy(raw(data, "Government", "Capital", "name"))?.replace(/\s*[(;,].*$/, "") ?? null),
    medianAge: figure(people("Median age", "total")),
    under15: under15 && { value: under15.value, year: over65?.year ?? null },
    over65,
    literacy: figure(people("Literacy", "total population")),
    literacyMen: figure(people("Literacy", "male")),
    literacyWomen: figure(people("Literacy", "female")),
    poverty: figure(raw(data, "Economy", "Population below poverty line")),
    youthUnemployment: figure(raw(data, "Economy", "Youth unemployment rate (ages 15-24)", "total")),
    infantDeaths: figure(people("Infant mortality rate", "total")),
    underweight: figure(people("Children under the age of 5 years underweight")),
    childMarriage: figure(people("Child marriage", "women married by age 18")),
    unsafeWater: figure(people("Drinking water source", "unimproved: total")?.replace("total:", "") ?? null),
    refugees: figure(moved("refugees")),
    displaced: figure(moved("IDPs")),
    stateless: figure(moved("stateless persons")),
    trafficking: tidy(raw(data, "Transnational Issues", "Trafficking in persons", "tier rating"))?.match(/^Tier (?:2 Watch List|\d)/i)?.[0] ?? null,
  };
}
if (problems.length) throw new Error(`No Factbook entry for: ${problems.join(", ")}`);
writeFileSync(path.resolve(import.meta.dirname, "../lib/data/countries.json"), `${JSON.stringify(countries, null, 1)}\n`);
console.log(`${Object.keys(countries).length} countries written.`);
