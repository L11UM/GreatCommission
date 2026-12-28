import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { baseURL } from "../../playwright.config";

const pages = ["/", "/news", "/news/search", "/news/category/bible-translation", "/field-reports", "/explore", "/become-a-missionary", "/resources", "/give", "/store", "/newsletter", "/about", "/contact", "/editorial-standards", "/privacy"];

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

test("every internal link leads to a real page", async ({ page, request }) => {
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
