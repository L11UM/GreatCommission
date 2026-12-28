import { type Nation, nations } from "./nations";

const DAY = 86_400_000;

/** Whole days since 1970 for a calendar date, whatever the clock or time zone. */
export const dayNumber = (year: number, month: number, day: number) => Math.floor(Date.UTC(year, month - 1, day) / DAY);
export const utcToday = () => Math.floor(Date.now() / DAY);
export const localToday = () => {
  const now = new Date();
  return dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate());
};
export const dateOf = (day: number) => new Date(day * DAY);

// The list starts again with Afghanistan on January 1, 2027, and every 193 days after that.
const START = dayNumber(2027, 1, 1);
export const nationFor = (day: number): Nation => nations[(((day - START) % nations.length) + nations.length) % nations.length];

/** The next day, counting today, that a nation comes up. */
export function nextDayFor(nation: Nation, today: number) {
  for (let day = today; day < today + nations.length; day++) if (nationFor(day) === nation) return day;
  return today;
}

export type Theme = { title: string; verse: string; reference: string; prayer: (nation: string) => string };

/**
 * One theme for each day of the week, Sunday first. The prayers say nothing about conditions in a
 * particular country, because we would need a source for that. Verses are from the World English Bible.
 */
export const themes: Theme[] = [
  {
    title: "Worship",
    verse: "let the peoples praise you, God. Let all the peoples praise you. Oh let the nations be glad and sing for joy",
    reference: "Psalm 67:3–4",
    prayer: (nation) =>
      `Lord, thank you for everyone who already worships you in ${nation}. Bring their praise together across every language and background, and let those who don’t know you yet find their joy in you.`,
  },
  {
    title: "Workers for the harvest",
    verse: "The harvest indeed is plentiful, but the laborers are few. Pray therefore that the Lord of the harvest will send out laborers into his harvest.",
    reference: "Matthew 9:37–38",
    prayer: (nation) =>
      `Lord of the harvest, send workers to ${nation}, and raise them up from within it. Give them courage, love and patience. If you are calling someone we know, help them hear you, and make us willing to send them.`,
  },
  {
    title: "Those who haven’t heard",
    verse: "How will they believe in him whom they have not heard? How will they hear without a preacher?",
    reference: "Romans 10:14",
    prayer: (nation) =>
      `Father, you know everyone in ${nation} who has never clearly heard who Jesus is. Put a believer, a Bible or a kind neighbor in their path. Give them someone to ask, and open their hearts to the answer.`,
  },
  {
    title: "The church",
    verse: "This I pray, that your love may abound yet more and more in knowledge and all discernment",
    reference: "Philippians 1:9",
    prayer: (nation) =>
      `Strengthen your church in ${nation}. Keep it united, honest and generous. Give pastors wisdom and rest, help parents pass on their faith, and let believers be known for how they love.`,
  },
  {
    title: "Leaders and peace",
    verse: "I exhort therefore, first of all, that petitions, prayers, intercessions, and givings of thanks be made for all men: for kings and all who are in high places, that we may lead a tranquil and quiet life in all godliness and reverence.",
    reference: "1 Timothy 2:1–2",
    prayer: (nation) =>
      `Give those who lead ${nation} wisdom and integrity. Bring justice where there is wrong, peace where there is conflict and help where there is need. Let people be free to seek you.`,
  },
  {
    title: "Those who suffer for their faith",
    verse: "Remember those who are in bonds, as bound with them, and those who are ill-treated, since you are also in the body.",
    reference: "Hebrews 13:3",
    prayer: (nation) =>
      `We remember anyone in ${nation} who is rejected, threatened or imprisoned for following Jesus. Guard them, provide for their families and let them know they aren’t forgotten. Soften the hearts of those who oppose them.`,
  },
  {
    title: "God’s word",
    verse: "pray for us, that the word of the Lord may spread rapidly and be glorified",
    reference: "2 Thessalonians 3:1",
    prayer: (nation) =>
      `Let your word spread quickly in ${nation}. Bless those who translate it, record it, carry it and teach it. Where anyone is still waiting for Scripture they can understand, bring it to them soon.`,
  },
];

export const themeFor = (day: number): Theme => themes[dateOf(day).getUTCDay()];

export const longDate = (day: number, withYear = false) =>
  new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", ...(withYear && { year: "numeric" }), timeZone: "UTC" }).format(dateOf(day));
