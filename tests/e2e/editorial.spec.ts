import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { expect, type Page, test } from "@playwright/test";
import sharp from "sharp";
import { local } from "../../playwright.config";

test.describe.configure({ mode: "serial" });

async function signIn(page: Page, role: "administrator" | "editor" | "contributor") {
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("Email address").fill(`${role}@example.test`);
  await page.getByLabel("Password").fill("local-test-only-1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(role === "contributor" ? "Your work" : "Review queue");
}

async function press(page: Page, name: string, result?: string | RegExp) {
  await page.getByRole("button", { name, exact: true }).click();
  if (result) await expect(page.getByText(result).first()).toBeVisible();
}

const status = (page: Page, name: string) => expect(page.locator("main strong").first()).toHaveText(name);

test("the admin turns away visitors", async ({ page }) => {
  for (const path of ["/admin", "/admin/articles", "/admin/missionaries", "/admin/subscribers"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login$/);
  }
});

test("a contributor drafts, an editor publishes, and it appears on the site", async ({ page, request }) => {
  await signIn(page, "contributor");
  await expect(page.getByRole("link", { name: "Missionaries" })).toHaveCount(0);
  expect((await page.goto("/admin/missionaries"))?.status()).toBe(404);
  await page.goto("/admin/articles/new");
  await page.getByLabel("Headline").fill("Workflow check headline");
  await page.getByLabel("Summary").fill("Written by an automated check.");
  await page.getByLabel("Type", { exact: true }).selectOption({ label: "Verified Reporting" });
  await page.getByLabel("Topic").selectOption({ label: "Evangelism" });
  await page.getByLabel("Author", { exact: true }).selectOption({ label: "Great Commission Network" });
  await page.getByLabel("Article", { exact: true }).fill("First paragraph.\n\n<script>alert(1)</script>\n\n## Heading");
  await press(page, "Save draft");
  await expect(page).toHaveURL(/\/admin\/articles\/[0-9a-f-]{36}$/);
  const url = page.url();
  await press(page, "Submit for review");
  await status(page, "Pending Review");
  await expect(page.getByRole("button", { name: "Approve" })).toHaveCount(0);
  expect((await request.get("/news/workflow-check-headline")).status()).toBe(404);

  await signIn(page, "editor");
  await page.goto(url);
  await press(page, "Approve");
  await status(page, "Approved");
  await press(page, "Publish", /need a source name and link/);
  await page.getByLabel("Source name").fill("Example source");
  await page.getByLabel("Source link").fill("https://example.org/story");
  await press(page, "Save changes", "Saved.");
  await page.goto(url.replace("/admin/", "/admin/preview/"));
  await expect(page.getByText("This is not public.")).toBeVisible();
  await page.goto(url);
  await press(page, "Publish");
  await status(page, "Published");

  await page.goto("/news/workflow-check-headline");
  await expect(page.locator("h1")).toHaveText("Workflow check headline");
  await expect(page.getByText("Verified Reporting").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Example source" })).toHaveAttribute("href", "https://example.org/story");
  expect(await page.locator(".prose").innerHTML()).not.toContain("script");
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data).toMatchObject({ "@type": "NewsArticle", headline: "Workflow check headline" });
  expect((await request.get(new URL((await page.locator('meta[property="og:image"]').getAttribute("content"))!).pathname)).headers()["content-type"]).toBe("image/png");
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((item) => item.id)).toEqual([]);

  for (const path of ["/", "/news", "/news/category/evangelism", "/news/search?q=workflow", "/sitemap.xml"]) {
    expect(await (await request.get(path)).text(), path).toMatch(/workflow-check-headline/);
  }

  await page.goto(url);
  page.once("dialog", (dialog) => dialog.accept());
  await press(page, "Take down");
  await status(page, "Archived");
  expect((await request.get("/news/workflow-check-headline")).status()).toBe(404);
  expect(await (await request.get("/")).text()).not.toContain("workflow-check-headline");
});

test("a field report needs consent, protects details, and comes down when consent is withdrawn", async ({ page, request }) => {
  await signIn(page, "editor");
  await page.goto("/admin/missionaries/new");
  await expect(page.getByLabel("This name has been changed for safety")).toBeChecked();
  await page.getByLabel("Public name").fill("Consent Check");
  await page.getByLabel("Region", { exact: true }).fill("Test Region");
  await press(page, "Save draft");
  await expect(page).toHaveURL(/\/admin\/missionaries\/[0-9a-f-]{36}$/);
  const person = page.url();
  await page.getByLabel("Real name").fill("SECRET-REAL-NAME");
  await page.getByLabel("Exact location").fill("SECRET-PLACE");
  await press(page, "Save private details", "Private details saved.");

  await press(page, "Submit for review");
  await press(page, "Approve");
  await press(page, "Publish", "Consent does not cover: any recorded consent.");
  await page.getByRole("checkbox", { name: "Story" }).check();
  await page.getByRole("checkbox", { name: "Location" }).check();
  await page.getByLabel("How they agreed").fill("Signed form");
  await page.getByLabel("Date they agreed").fill("2026-01-02");
  await press(page, "Record consent", "Consent recorded.");
  await press(page, "Publish");
  await status(page, "Published");

  await page.goto("/admin/field-reports/new");
  await page.getByLabel("Headline").fill("Consent check report");
  await page.getByLabel("Missionary").selectOption({ label: "Consent Check" });
  await page.getByLabel("Format").selectOption({ label: "Ministry update" });
  await page.getByLabel("Region", { exact: true }).fill("Test Region");
  await page.getByLabel("Report", { exact: true }).fill("Report text.");
  await press(page, "Save draft");
  await press(page, "Submit for review");
  await press(page, "Approve");
  await press(page, "Publish");
  await status(page, "Published");

  for (const path of ["/field-reports/consent-check-report", "/missionaries/consent-check", "/field-reports", "/"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(await response.text(), path).not.toContain("SECRET");
  }
  await page.goto("/field-reports/consent-check-report");
  await expect(page.getByText("Firsthand Account").first()).toBeVisible();
  await expect(page.getByText("Name changed for safety")).toBeVisible();

  await page.goto(person);
  page.once("dialog", (dialog) => dialog.accept());
  await press(page, "Withdraw consent");
  await expect(page.getByText(/^Withdrawn/)).toBeVisible();
  for (const path of ["/field-reports/consent-check-report", "/missionaries/consent-check"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("uploaded photos lose their location data and stay private until published", async ({ page, request }) => {
  const original = await sharp({ create: { width: 1200, height: 800, channels: 3, background: "#456" } })
    .withExif({ IFD0: { Make: "SECRET-CAMERA" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "51/1 30/1 0/1" } }).jpeg().toBuffer();
  expect((await sharp(original).metadata()).exif).toBeTruthy();
  await signIn(page, "editor");
  await page.goto("/admin/images");
  await page.getByLabel("Image, up to 4 MB").setInputFiles({ name: "photo.jpg", mimeType: "image/jpeg", buffer: original });
  await page.getByLabel("Description for people who can’t see it").fill("A plain test image");
  await page.getByLabel("Credit", { exact: true }).fill("Automated test");
  await page.getByLabel("License or permission").fill("Test only");
  await press(page, "Add image", /location and camera data were removed/);
  await page.reload();
  const src = (await page.getByAltText("A plain test image").getAttribute("src"))!;
  const seen = await page.request.get(src);
  expect(seen.status()).toBe(200);
  const file = await seen.body();
  expect((await sharp(file).metadata()).exif).toBeUndefined();
  expect(file.includes("SECRET-CAMERA")).toBe(false);
  expect((await request.get(src)).status()).toBe(404);
});

test("newsletter: sign up, confirm, unsubscribe", async ({ page, request }) => {
  const db = createClient(local.url, local.secret, { auth: { persistSession: false } });
  const record = async () => (await db.from("newsletter_subscribers").select("*").eq("email", "reader@example.test").single()).data!;
  await page.goto("/newsletter");
  await page.getByLabel("Email address").fill("Reader@example.test");
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByText("Check your inbox")).toBeVisible();
  expect(await record()).toMatchObject({ status: "pending", source_page: "newsletter" });
  expect((await record()).consent_text).toContain("The Mission Dispatch");

  const mail = (await (await request.get(`${local.mailbox}/sent`)).json()).at(-1);
  expect(mail.to).toEqual(["reader@example.test"]);
  expect(mail.text).toContain("Test Address, Example City");
  const [confirmUrl, unsubscribeUrl] = mail.text.match(/http\S+/g);
  await page.goto(confirmUrl);
  expect((await record()).status).toBe("pending");
  await page.getByRole("button", { name: "Confirm subscription" }).click();
  await expect(page.getByText("You’re subscribed.")).toBeVisible();
  expect((await record()).status).toBe("confirmed");
  await page.goto(confirmUrl);
  await page.getByRole("button", { name: "Confirm subscription" }).click();
  await expect(page.getByText("expired or was already used")).toBeVisible();

  await page.goto(unsubscribeUrl);
  await page.getByRole("button", { name: "Unsubscribe" }).click();
  await expect(page.getByText("You’re unsubscribed.")).toBeVisible();
  expect((await record()).status).toBe("unsubscribed");
  const oneClick = mail.headers["List-Unsubscribe"].slice(1, -1);
  expect((await request.post(oneClick)).status()).toBe(200);
});

test("contact messages reach the admin, and bots do not", async ({ page }) => {
  for (const [name, bot] of [["Real Person", false], ["Spam Bot", true]] as const) {
    await page.goto("/contact");
    await page.getByLabel("Your name").fill(name);
    await page.getByLabel("Email address").fill("person@example.test");
    await page.getByLabel("Message").fill("Hello from a test.");
    if (bot) await page.locator('input[name="website"]').evaluate((input: HTMLInputElement) => (input.value = "http://spam.example"));
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Your message was sent.")).toBeVisible();
  }
  await signIn(page, "editor");
  await page.goto("/admin/messages");
  await expect(page.getByText("Real Person")).toBeVisible();
  await expect(page.getByText("Spam Bot")).toHaveCount(0);
  await press(page, "Mark as handled");
  await expect(page.getByRole("button", { name: "Reopen" })).toBeVisible();
});

test("only administrators see subscribers and the team", async ({ page }) => {
  await signIn(page, "editor");
  for (const path of ["/admin/subscribers", "/admin/team"]) expect((await page.goto(path))?.status()).toBe(404);
  await signIn(page, "administrator");
  await page.goto("/admin/subscribers");
  await expect(page.getByText("reader@example.test")).toBeVisible();
  await page.goto("/admin/team");
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((item) => item.id)).toEqual([]);
});
