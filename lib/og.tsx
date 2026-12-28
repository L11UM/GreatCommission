import "server-only";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const ogSize = { width: 1200, height: 630 };
const font = (name: string) => readFile(path.join(process.cwd(), "app/fonts/og", name));

/** The preview image for shared links, set in the site's own type. */
export async function ogImage({ headline, label, place }: { headline: string; label?: string; place?: string }) {
  const [caslon, franklin] = await Promise.all([font("caslon-500.ttf"), font("franklin-500.ttf")]);
  const text = headline.length > 150 ? `${headline.slice(0, 147).trimEnd()}…` : headline;
  const size = text.length > 100 ? 68 : text.length > 60 ? 84 : 108;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: place ? "#1b4332" : "#fbf7ea", color: place ? "#fbf7ea" : "#262824", padding: "52px 64px", fontFamily: "Franklin" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {place && <div style={{ fontFamily: "Caslon", fontSize: 56, color: "#c9d3bd", marginBottom: 18 }}>{place}</div>}
          <div style={{ fontFamily: "Caslon", fontSize: size, lineHeight: 0.98, letterSpacing: "-0.015em" }}>{text}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: `5px solid ${place ? "#c9d3bd" : "#262824"}`, paddingTop: 20, fontSize: 28 }}>
          <div style={{ fontFamily: "Caslon", fontSize: 42 }}>Great Commission Network</div>
          <div>{label ?? ""}</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Caslon", data: caslon, weight: 500 },
        { name: "Franklin", data: franklin, weight: 500 },
      ],
    },
  );
}
