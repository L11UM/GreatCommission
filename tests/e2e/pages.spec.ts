import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { baseURL } from "../../playwright.config";

const pages = ["/", "/news", "/news/search", "/news/category/bible-translation", "/field-reports", "/pray", "/pray/vietnam", "/pray/cote-d-ivoire", "/pray/north-korea", "/pray/united-kingdom", "/explore", "/become-a-missionary", "/become-a-missionary/path", "/care-team", "/resources", "/give", "/store", "/newsletter", "/bible-in-any-language", "/for-churches", "/good-news", "/about", "/contact", "/editorial-standards", "/privacy"];

for (const path of pages) {
  test(`${path} is complete, accessible and fits every screen`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    page.on("pageerror", (error) => problems.push(error.message));
    expect((await page.goto(path))?.status()).toBe(200);

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/Great Commission Network/);
    expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy();
    expect(await page.locator('meta[property="og:image"]').getAttribute("content")).toContain(baseURL);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical?.replace(/\/$/, "")).toBe(`${baseURL}${path}`.replace(/\/$/, ""));
    expect(await page.locator("body").innerText()).not.toMatch(/demonstration|a sample /i);

    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `overflow at ${width}`).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((item) => `${item.id}: ${item.nodes[0].html}`), `accessibility at ${width}`).toEqual([]);
    }
    expect(problems).toEqual([]);
  });
}

test("today's nation follows the visitor's own date", async ({ browser }) => {
  // 05:30 on January 1 in London is still December 31 in Phoenix.
  for (const [timezoneId, nation] of [["Europe/London", "Afghanistan"], ["America/Phoenix", "Zimbabwe"]]) {
    const context = await browser.newContext({ timezoneId, baseURL });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date("2027-01-01T05:30:00Z"));
    await page.goto("/pray");
    await expect(page.locator("article h2")).toHaveText(nation);
    await page.goto("/");
    await expect(page.locator("#nations")).toHaveText(`Today we pray for ${nation}`);
    await context.close();
  }
});

test("a country page says what is going on, what to pray for and how to go", async ({ page }) => {
  await page.goto("/pray");
  await page.locator(".nations").getByRole("link", { name: "Vietnam", exact: true }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([/What’s going on in Vietnam/, /What to pray for in Vietnam/, /How to become a missionary in Vietnam/, /Share/]);
  await expect(page.getByRole("heading", { name: "Freedom to follow Jesus" })).toBeVisible();
  await expect(page.getByRole("link", { name: "OMF" })).toHaveAttribute("href", /omf\.org/);
});

test("the path gives one step at a time and remembers it on this device only", async ({ page }) => {
  await page.goto("/become-a-missionary/path");
  const sent: string[] = [];
  page.on("request", (request) => request.method() !== "GET" && sent.push(request.url()));
  const step = page.locator("main h2").first();
  await expect(step).toHaveText(/Pray every day for a month/);
  await page.getByRole("button", { name: "I’ve done this" }).click();
  await expect(step).toHaveText(/why you’d go/);
  await expect(step).toBeFocused();
  await page.getByRole("button", { name: "Show me another" }).click();
  await expect(step).toHaveText(/Acts 13/);
  await page.getByLabel("Where are you now?").selectOption({ label: "I’m raising support" });
  await expect(step).toHaveText(/full amount in writing/);
  await page.getByLabel("Needed each month").fill("4,000");
  await page.getByLabel("Promised so far").fill("1500");
  await page.getByLabel("A usual monthly gift").fill("75");
  await expect(page.getByText("That’s about 34 more people giving 75.")).toBeVisible();

  await page.reload();
  await expect(step).toHaveText(/full amount in writing/);
  await page.getByRole("button", { name: "clear it" }).click();
  await expect(step).toHaveText(/Pray every day for a month/);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  expect(sent).toEqual([]);
});

test("the prayer calendar is served as a calendar", async ({ request }) => {
  const response = await request.get("/pray-calendar");
  expect(response.headers()["content-type"]).toContain("text/calendar");
  expect((await response.text()).startsWith("BEGIN:VCALENDAR")).toBe(true);
});

test("an unknown nation is a 404", async ({ request }) => {
  expect((await request.get("/pray/atlantis")).status()).toBe(404);
});

test("every internal link leads to a real page", async ({ page, request }) => {
  test.setTimeout(180_000);
  const links = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    for (const href of await page.locator("a[href^='/']").evaluateAll((list) => list.map((a) => a.getAttribute("href")!))) links.add(href);
  }
  expect(links.size).toBeGreaterThan(20);
  for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
});

test("the menu works by keyboard on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Give" }).press("Enter");
  await expect(page).toHaveURL(/\/give$/);
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
});

test("demo content is not in a production build", async ({ request }) => {
  for (const path of ["/", "/news", "/field-reports", "/resources", "/news/search?q=sample", "/sitemap.xml"]) {
    expect(await (await request.get(path)).text(), path).not.toMatch(/demonstration content|demo-|sample lead/i);
  }
  for (const path of ["/news/demo-lead-story", "/field-reports/demo-report", "/missionaries/demo-missionary"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("unpublished drafts are not public", async ({ request }) => {
  expect((await request.get("/news/full-bible-now-in-807-languages")).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("807");
});
