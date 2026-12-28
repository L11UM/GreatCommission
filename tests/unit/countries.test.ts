import { describe, expect, it } from "vitest";
import { countries, faithOf, religiousFreedom } from "@/lib/countries";
import { needsCare, sendersFor } from "@/lib/going";
import { findNation, nations } from "@/lib/nations";
import { prayerPoints } from "@/lib/prayer-points";
import { readAdvice } from "@/lib/travel-advice";
import { israel, nigeria, sudan, ukraine } from "../fixtures/advice";

const now = new Date("2026-12-28T12:00:00Z");

describe("country facts", () => {
  it("covers every nation, with a code of its own", () => {
    expect(Object.keys(countries).sort()).toEqual(nations.map((nation) => nation.slug).sort());
    expect(new Set(Object.values(countries).map((country) => country.code)).size).toBe(193);
  });

  it("holds plain text and believable figures", () => {
    for (const [slug, country] of Object.entries(countries)) {
      expect(JSON.stringify(country), slug).not.toMatch(/&\w+;|<\/?[a-z]+>|undefined|NaN/);
      expect(country.population.value, slug).toBeGreaterThan(5000);
      for (const share of [country.literacy, country.poverty, country.unsafeWater, country.underweight, country.childMarriage, country.youthUnemployment]) {
        if (share) expect(share.value, slug).toBeLessThanOrEqual(100);
      }
    }
  });

  it("knows the largest faith", () => {
    expect(faithOf(countries.india.religions).largest).toBe("Hindu");
    expect(faithOf(countries.sudan.religions).largest).toBe("Muslim");
    expect(faithOf(countries.brazil.religions).largest).toBe("Christian");
  });
});

describe("prayer points", () => {
  it("gives every nation at least three different points, each with a source", () => {
    for (const nation of nations) {
      const points = prayerPoints(nation, countries[nation.slug], null);
      expect(points.length, nation.name).toBeGreaterThanOrEqual(3);
      expect(new Set(points.map((point) => point.title)).size).toBe(points.length);
      for (const point of points) {
        expect(point.source, nation.name).not.toBe("");
        expect(`${point.fact} ${point.prayer}`, nation.name).not.toMatch(/undefined|NaN|null|\.\.|unreached/);
      }
    }
  });

  it("puts what is happening now first", () => {
    const place = findNation("sudan")!;
    expect(prayerPoints(place, countries.sudan, readAdvice(sudan, now))[0].title).toBe("An end to the fighting");
  });
});

describe("the travel advice reader", () => {
  it("keeps the whole-country warning and its reason", () => {
    const advice = readAdvice(sudan, now)!;
    expect(advice.warnings).toHaveLength(1);
    expect(advice.warnings[0]).toContain("advises against all travel to Sudan because of the ongoing military conflict");
    expect(advice.situation.map((note) => note.text).join(" ")).toContain("several ceasefires");
  });

  it("never takes one region's warning for the whole", () => {
    expect(readAdvice(ukraine, now)!.warnings).toEqual([
      "The UK Foreign Office advises against all travel to Crimea.",
      "The UK Foreign Office advises against all travel to within 50km of the border with Belarus in these regions: Volyn; Rivne; Zhytomyr.",
      "The UK Foreign Office advises against all travel to all other regions of Ukraine (with the exception of some Western regions).",
      "The UK Foreign Office advises against all but essential travel to these regions in western Ukraine: Zakarpattia, Lviv (all parts); Volyn (parts further than 50km from the border with Belarus).",
    ]);
    expect(readAdvice(ukraine, now)!.situation.map((note) => note.heading)).toEqual(["Russian invasion of Ukraine"]);
    const advice = readAdvice(israel, now)!;
    expect(advice.warnings).toHaveLength(3);
    expect(advice.warnings[0]).toBe("The UK Foreign Office advises against all travel to Gaza.");
    expect(advice.situation[0].heading).toBe("Regional tensions");
  });

  it("still warns when it can't read the warning", () => {
    const page = { base_path: "/x", details: { alert_status: ["avoid_all_travel_to_whole_country"], parts: [{ slug: "warnings-and-insurance", body: "<h2>New layout</h2>" }] } };
    expect(readAdvice(page, now)!.warnings[0]).toContain("advises against travel to at least part of this country");
  });

  it("turns a list of places into a sentence", () => {
    expect(readAdvice(nigeria, now)!.warnings[0]).toBe("The UK Foreign Office advises against all travel to: Borno State; Yobe State; Adamawa State; Gombe State.");
  });

  it("describes the country and leaves out advice to visitors", () => {
    const advice = readAdvice(nigeria, now)!;
    const text = advice.situation.map((note) => note.text).join(" ");
    expect(advice.situation[0].heading).toBe("The country as a whole");
    expect(text).toContain("Boko Haram");
    expect(text).not.toMatch(/\byou|British|check current|methanol|FCDO/i);
  });

  it("lists recent changes that are news, not travel paperwork", () => {
    const { changes } = readAdvice(nigeria, now)!;
    expect(changes.map((change) => change.text)).toEqual([
      "The Ebola outbreak has been declared over.",
      "The UK Foreign Office now advises against all travel to Sokoto State.",
      "New information about Governorship elections taking place in Osun State on 15 August.",
    ]);
  });

  it("doesn't make a possible danger sound like a present one", () => {
    const body = "<h2>Terrorism</h2><h3>Terrorism in Vietnam</h3><p>Terrorist attacks in Vietnam can’t be ruled out.</p><p>Attacks could be indiscriminate including in places visited by foreign nationals.</p>";
    const delays = "<h2>Global travel impacts due to escalation in the Middle East</h2><p>Escalation in the Middle East has caused widespread travel disruption.</p>";
    const page = { base_path: "/x", details: { parts: [{ slug: "warnings-and-insurance", body: delays }, { slug: "safety-and-security", body }] } };
    expect(readAdvice(page, now)!.situation).toEqual([]);
  });

  it("finds gangs among the advice about crime, and leaves out embassy news", () => {
    const warning = "<h2>FCDO advises against travel</h2><p>FCDO advises against all travel to Haiti due to the volatile security situation. Our ability to provide consular assistance is severely limited.</p>";
    const crime = "<h2>Crime</h2><p>Pickpocketing is common in markets.</p><p>Armed gangs control large parts of the capital. Keep your car doors locked.</p>";
    const quakes = "<h2>Extreme weather and natural disasters</h2><h3>Earthquakes</h3><p>Earthquakes are a risk in Haiti. The US Federal Emergency Management Agency website has advice about what to do.</p>";
    const advice = readAdvice({ base_path: "/x", details: { country: { name: "Haiti" }, parts: [{ slug: "warnings-and-insurance", body: warning }, { slug: "safety-and-security", body: crime + quakes }] } }, now)!;
    expect(advice.warnings).toEqual(["The UK Foreign Office advises against all travel to Haiti due to the volatile security situation."]);
    expect(advice.situation.map((note) => note.text)).toEqual(["Earthquakes are a risk in Haiti.", "Armed gangs control large parts of the capital."]);
  });

  it("returns nothing for a page it doesn't understand", () => {
    expect(readAdvice({}, now)).toBeNull();
    expect(readAdvice({ base_path: "/x", details: {} }, now)).toBeNull();
  });
});

describe("going there", () => {
  it("asks for care where faith is restricted or travel is advised against", () => {
    expect(needsCare(findNation("north-korea")!, null)).toBe(true);
    expect(needsCare(findNation("sudan")!, readAdvice(sudan, now))).toBe(true);
    expect(needsCare(findNation("japan")!, null)).toBe(false);
    expect(religiousFreedom("japan")).toBeNull();
  });

  it("offers somewhere to start for every nation", () => {
    for (const nation of nations) expect(sendersFor(nation, countries[nation.slug]).length).toBeGreaterThan(0);
    expect(sendersFor(findNation("vietnam")!, countries.vietnam)[0].name).toBe("OMF");
  });
});
