import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { movesFor, slugify } from "@/lib/admin";
import { isEmail } from "@/lib/forms";
import { cleanImage } from "@/lib/images";
import { renderMarkdown } from "@/lib/markdown";
import { unMemberStates } from "@/lib/nations";

describe("markdown", () => {
  it("removes scripts, handlers, images and unsafe links", () => {
    const html = renderMarkdown('<script>x</script><img src=x onerror=x>\n\n[a](javascript:x)\n\n<p onclick="x">b</p>');
    expect(html).not.toMatch(/script|onerror|onclick|<img|javascript/);
  });
  it("keeps headings below the page title", () => {
    expect(renderMarkdown("# One")).toBe("<h2>One</h2>\n");
  });
});

describe("images", () => {
  it("drops every kind of metadata, keeps the right way up and limits the size", async () => {
    const input = await sharp({ create: { width: 3000, height: 1500, channels: 3, background: "red" } })
      .withExif({ IFD0: { Make: "Cam" }, IFD3: { GPSLatitude: "1/1 2/1 3/1" } }).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    const { data, width, height } = await cleanImage(input);
    const after = await sharp(data).metadata();
    expect([after.exif, after.xmp, after.iptc]).toEqual([undefined, undefined, undefined]);
    expect([width, height]).toEqual([1200, 2400]);
  });
  it("rejects files that are not images", async () => {
    await expect(cleanImage(Buffer.from("<svg"))).rejects.toThrow();
  });
});

describe("helpers", () => {
  it("makes readable web addresses", () => {
    expect(slugify("  Côte d’Ivoire: 3 New Churches!  ")).toBe("cote-d-ivoire-3-new-churches");
  });
  it("checks email addresses", () => {
    expect(isEmail("name@example.org")).toBe(true);
    for (const bad of ["name", "a@b", "a b@c.org", "a@b.org, c@d.org"]) expect(isEmail(bad), bad).toBe(false);
  });
  it("never offers contributors a way to publish", () => {
    for (const status of ["draft", "pending_review", "approved", "published", "archived"] as const) {
      expect(movesFor(status, "contributor").some((move) => move.to === "approved" || move.to === "published")).toBe(false);
    }
  });
  it("lists 193 nations once each", () => {
    expect(new Set(unMemberStates).size).toBe(193);
  });
});
