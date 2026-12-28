import "server-only";
import { type Country, faithOf, type Figure, groupsOf, people, religiousFreedom } from "./countries";
import type { Nation } from "./nations";
import type { Advice } from "./travel-advice";

/** One thing to pray for: what is known, where that comes from, and a short prayer. */
export type PrayerPoint = { title: string; fact: string; source: string; url?: string; prayer: string };

const joined = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : items[0]);
const from = (figure: Figure) => `World Factbook${figure.year ? `, ${figure.year}` : ""}`;
const percent = (figure: Figure) => `${figure.value >= 10 ? Math.round(figure.value) : figure.value}%`;
const start = (text: string) => text[0].toUpperCase() + text.slice(1);
/** The Factbook puts the year of a list at its end: "(2019 est.)". */
const listed = (text: string) => ({
  text: text.replace(/\s*\((\d{4}(?:-\d{2,4})?)\s*(?:est\.?)?\)\s*$/, "").replace(/[.;,]\s*$/, ""),
  source: `World Factbook${text.match(/\((\d{4}(?:-\d{2,4})?)\s*(?:est\.?)?\)\s*$/)?.[1]?.replace(/^/, ", ") ?? ""}`,
});

/** Subjects in the live UK advice that call for prayer now. The fact claims no more than that the advice mentions them. */
const current: { title: string; pattern: RegExp; subject: string; prayer: (place: string) => string }[] = [
  {
    title: "An end to the fighting",
    pattern: /\b(armed|military|ongoing|internal|current) conflict|\bcivil war\b|\bfighting\b|\bair ?strikes?\b|\bshelling\b|military operations|\bclashes\b|\bmissiles?\b|\bdrone (?:attack|strike)|\bceasefire/i,
    subject: "fighting or military action",
    prayer: (place) => `Lord, bring the fighting in ${place} to an end. Protect civilians, comfort those who have buried people they love, and give leaders the courage to make peace. Let your people there be known for mercy.`,
  },
  {
    title: "Protection from violence",
    pattern: /\bkidnap|terrorists? (?:groups? )?(?:are|is) (?:very )?likely|terrorist attacks? (?:in [^.]* )?(?:are|is) (?:very )?likely|threat from [A-Z]|\bbanditry\b|intercommunal violence|\binsurgen|\b[Aa]rmed (?:gangs?|groups?|criminal)|\b[Gg]ang(?:s|\s+violence)\b|\b[Cc]artels?\b/,
    subject: "kidnapping, terrorism, gangs or armed groups",
    prayer: (place) => `Father, protect people in ${place} who live with the fear of violence. Bring home those who have been taken. Turn the hearts of those who do harm, and bring them to repentance.`,
  },
  {
    title: "Justice and calm",
    pattern: /\bprotests?\b|\bdemonstrations?\b|\bunrest\b|state of emergency|\bcurfew/i,
    subject: "protests or political unrest",
    prayer: (place) => `God of justice, hear those in ${place} who have been wronged. Keep streets safe, restrain violence on every side, and give leaders the humility to listen.`,
  },
  {
    title: "Health workers and the sick",
    pattern: /\b(outbreak|ebola|cholera|mpox|marburg)\b/i,
    subject: "an outbreak of disease",
    prayer: (place) => `Healer, have mercy on the sick in ${place}. Protect nurses, doctors and families who care for them, and bring clean water, medicine and good information where they are needed.`,
  },
  {
    title: "Places in harm’s way",
    pattern: /\b(earthquakes?|cyclones?|hurricanes?|typhoons?|flood(?:s|ing)?|volcan\w+|tsunamis?|wildfires?|landslides?|drought)\b/i,
    subject: "earthquakes, storms, floods or other natural disasters",
    prayer: (place) => `Maker of land and sea, shelter people in ${place} when disaster comes. Help communities prepare, help rescuers arrive in time, and make churches quick to open their doors.`,
  },
];

function currentPoints(place: string, advice: Advice | null): PrayerPoint[] {
  if (!advice) return [];
  // Only descriptions count. A note that an outbreak is over is not a reason to pray for its end.
  const text = [...advice.warnings, ...advice.situation.flatMap(({ heading, text }) => [heading, text])].join("\n");
  return current
    .filter(({ pattern }) => pattern.test(text))
    .slice(0, 3)
    .map(({ title, subject, prayer }) => ({ title, fact: `The UK government’s current travel advice mentions ${subject} here.`, source: "GOV.UK travel advice", url: advice.url, prayer: prayer(place) }));
}

/** Needs shown by the figures, each with how far past the point of concern it is, so the most serious come first. */
function needs(place: string, country: Country, most: number): PrayerPoint[] {
  const total = country.population.value;
  const found: (PrayerPoint & { weight: number })[] = [];
  const add = (figure: Figure | null, weight: (value: number) => number, point: (value: Figure) => Omit<PrayerPoint, "source">) => {
    if (figure && weight(figure.value) >= 0.6) found.push({ ...point(figure), source: from(figure), weight: weight(figure.value) });
  };
  /** Large in itself, or large for the size of the country. */
  const crowd = (count: number, large: number, share: number) => (count < 1000 ? 0 : Math.max(Math.min(count / large, 6), count / total / share));

  add(country.displaced, (value) => crowd(value, 150_000, 0.01) * 1.3, (figure) => ({
    title: "People forced from their homes",
    fact: `About ${people(figure.value)} people have had to leave their homes and are still inside the country.`,
    prayer: `Lord, you know each person in ${place} who has had to leave home. Give them safety, food and shelter today, reunite families, and open the way home.`,
  }));
  add(country.refugees, (value) => crowd(value, 200_000, 0.01), (figure) => ({
    title: "Refugees",
    fact: `About ${people(figure.value)} refugees from other countries live here.`,
    prayer: `Father, you love the stranger. Give refugees in ${place} safety, work and friends. May churches welcome them as they would welcome you.`,
  }));
  add(country.infantDeaths, (value) => value / 28, (figure) => ({
    title: "Mothers and newborn babies",
    fact: `About ${Math.round(figure.value)} of every 1,000 babies die before their first birthday.`,
    prayer: `Giver of life, protect mothers and babies in ${place}. Provide midwives, clinics and medicine, and be close to parents who grieve.`,
  }));
  add(country.underweight, (value) => value / 10, (figure) => ({
    title: "Hungry children",
    fact: `About ${percent(figure)} of children under five are underweight.`,
    prayer: `You told your disciples to feed the hungry. Give children in ${place} their daily bread, and bless parents, farmers and aid workers who provide it.`,
  }));
  add(country.unsafeWater, (value) => value / 12, (figure) => ({
    title: "Clean water",
    fact: `About ${percent(figure)} of people have no improved source of drinking water.`,
    prayer: `Lord, bring clean water to every community in ${place}. Bless those who dig wells and lay pipes, and let many also find the living water you give.`,
  }));
  add(country.poverty, (value) => value / 28, (figure) => ({
    title: "Families in poverty",
    fact: `About ${percent(figure)} of people live below the national poverty line.`,
    prayer: `God who hears the poor, provide honest work and fair pay in ${place}. Keep families together, and make your people generous.`,
  }));
  add(country.childMarriage, (value) => value / 22, (figure) => ({
    title: "Girls and young women",
    fact: `About ${percent(figure)} of young women were married before they turned 18.`,
    prayer: `Father, protect girls in ${place}. Let them grow up safe, go to school, and know how much they are worth to you.`,
  }));
  add(country.literacy, (value) => (100 - value) / 22, (figure) => ({
    title: "People who can’t read",
    fact: `About ${percent({ ...figure, value: 100 - figure.value })} of adults can’t read${country.literacyWomen && country.literacyMen && country.literacyMen.value - country.literacyWomen.value >= 10 ? `. Among women it is ${percent({ ...figure, value: 100 - country.literacyWomen.value })}` : ""}.`,
    prayer: `Lord, open doors to learning in ${place}. Until everyone can read, let your word be heard: spoken, sung, and told from one person to another.`,
  }));
  add(country.youthUnemployment, (value) => value / 22, (figure) => ({
    title: "Young people looking for work",
    fact: `About ${percent(figure)} of 15 to 24-year-olds who want work can’t find it.`,
    prayer: `Give young people in ${place} good work and hope for the future. Guard them from despair and from those who would use them.`,
  }));
  add(country.stateless, (value) => crowd(value, 100_000, 0.01), (figure) => ({
    title: "People without a country",
    fact: `About ${people(figure.value)} people here belong to no country in law.`,
    prayer: `Lord, you know by name those whom no country claims. Win them papers, protection and a place to belong in ${place}, and a home in your kingdom.`,
  }));
  if (country.trafficking === "Tier 3") {
    found.push({
      title: "People who are trafficked",
      fact: "The US State Department’s 2025 report on human trafficking gives this country its lowest rating, Tier 3.",
      source: "Trafficking in Persons Report, 2025",
      url: "https://www.state.gov/reports/2025-trafficking-in-persons-report/",
      prayer: `Break the chains of people in ${place} who are bought, sold or forced to work. Expose traffickers, strengthen honest officials, and heal those who get free.`,
      weight: 1.6,
    });
  }
  add(country.under15, (value) => value / 34, (figure) => ({
    title: "Children",
    fact: `About ${percent(figure)} of people are under 15.`,
    prayer: `Jesus, you said, “Allow the little children to come to me.” Give children in ${place} good parents, teachers and churches who will show them who you are.`,
  }));
  add(country.over65, (value) => value / 19, (figure) => ({
    title: "Older people",
    fact: `About ${percent(figure)} of people are 65 or older.`,
    prayer: `Be near to older people in ${place}, above all those who live alone. Send them visitors who will listen, help and speak of you.`,
  }));
  // Every need past its point of concern, up to the limit. A country with few of them still gets three.
  return found
    .sort((one, two) => two.weight - one.weight)
    .filter(({ weight }, index) => index < most && (weight >= 1 || index < 3))
    .map(({ title, fact, source, url, prayer }) => ({ title, fact, source, url, prayer }));
}

export function prayerPoints(nation: Nation, country: Country, advice: Advice | null): PrayerPoint[] {
  const place = nation.inText;
  const points = currentPoints(place, advice);

  const freedom = religiousFreedom(nation.slug);
  if (freedom) {
    points.push({
      title: "Freedom to follow Jesus",
      fact: freedom.fact,
      source: "USCIRF annual report, 2026",
      url: freedom.url,
      prayer: `Strengthen believers in ${place} who pay a price for following you. Give them courage, wisdom and good friends in the faith. Soften those who oppose them, and give people of every faith the freedom to seek the truth.`,
    });
  }

  const faith = nation.slug === "north-korea" ? { largest: "mixed" as const, muslim: 0 } : faithOf(country.religions);
  if (country.religions) {
    const { text, source } = listed(country.religions);
    const neighbors = {
      Muslim: `Father, let Muslims in ${place} meet followers of Jesus who are kind, honest and patient. Give those who are searching a Bible they can read safely, and someone to read it with.`,
      Buddhist: `Father, let Buddhists in ${place} hear about Jesus from people they know and trust. Show them the peace he gives, and grow churches that feel at home in their culture.`,
      Hindu: `Father, let Hindus in ${place} see who Jesus is through friends who love them well. Give new believers grace with their families, and churches that will welcome them.`,
      Jewish: `God of Abraham, Isaac and Jacob, let Jewish people in ${place} come to know Jesus as the Messiah, and let his followers treat them with honor.`,
      none: `Many people in ${place} say they have no religion. Lord, stir up real questions, and place a believer close by who will listen first and answer gently.`,
      Christian: `Lord, make churches in ${place} hold to your word and love one another. Where faith is only a name, make it real, and send people from here to serve where few have heard.${faith.muslim >= 20 ? ` Let Christians and Muslims here live as good neighbors, and let many Muslims hear the good news from a friend.` : ""}`,
      mixed: `Father, let people of every background in ${place} hear about Jesus from someone they trust, and give his church there patience, clarity and love.`,
    };
    points.push({ title: "What people believe", fact: `${start(text)}.`, source, prayer: neighbors[faith.largest] });
  }

  const groups = groupsOf(country.peoples);
  const clean = groups.map(({ name }) => name.replace(/ and related$/, "").split("/")[0]);
  const namable = clean.length >= 3 && clean.every((name) => /^[\p{Lu}][\p{L}'’-]+(?: [\p{Lu}][\p{L}'’-]+)?$/u.test(name) && !/white|black|asian|african|european|mestizo|indigenous|american|colored|creole|^EU$|muslim|\bco\b/i.test(name));
  const peoples = listed(country.peoples);
  points.push({
    title: "The peoples who live here",
    fact: `${start(peoples.text)}.`,
    source: peoples.source,
    prayer: `Lord, you want worshipers from every people and language. Bring people in every community in ${place} to know you${namable ? `: ${clean.slice(0, 4).join(", ")}, and those too few to be listed here` : ", including those who are few in number or easily overlooked"}.`,
  });

  points.push(...needs(place, country, points.length > 4 ? 4 : 5));

  const languages = listed(country.languages);
  points.push({
    title: "God’s word in every language",
    fact: `${start(languages.text)}.`,
    source: languages.source,
    prayer: `Father, let everyone in ${place} read, hear or watch your word in the language they know best. Help translators, and those who record Scripture in speech and in sign.`,
  });

  const [first, ...rest] = country.cities;
  if (first && total(country) > 500_000) {
    points.push({
      title: rest.length ? "The cities" : first.name,
      fact: `${first.name} has about ${people(first.people)} people${rest.length ? `. Next in size ${rest.length > 1 ? "are" : "is"} ${joined(rest.map((city) => `${city.name} (${people(city.people)})`))}` : ""}.`,
      source: "World Factbook, 2023",
      prayer: `Lord, you told your people to seek the peace of the city. Plant churches in ${joined(country.cities.slice(0, 3).map((city) => city.name))} that serve their neighbors and speak of you.`,
    });
  }
  return points;
}

const total = (country: Country) => country.population.value;
