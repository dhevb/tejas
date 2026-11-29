import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brand } from "@/design-system/tokens";

export const ogSize = { width: 1200, height: 630 } as const;
export const ogContentType = "image/png";

/** Simple branded 1200×630 card. Text is public page copy only. */
export function renderOgCard({ heading, subheading, footer }: { heading: string; subheading: string; footer: string }) {
  const logo = readFileSync(join(process.cwd(), "public/brand/tejas-logo.jpg"));
  const src = `data:image/jpeg;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 48,
          padding: "72px",
          background: "#1A2B5D",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <img src={src} alt="" width={220} height={220} style={{ borderRadius: 110, objectFit: "cover" }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <span style={{ fontSize: 30, color: "#DE9A26", letterSpacing: "0.04em" }}>{brand.name} OLYMPIAD 2026–27</span>
          <span style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1, marginTop: 16, letterSpacing: "-0.02em" }}>{heading}</span>
          <span style={{ fontSize: 28, marginTop: 20, lineHeight: 1.35, opacity: 0.9 }}>{subheading}</span>
          <span style={{ fontSize: 22, marginTop: 32, opacity: 0.75 }}>{footer}</span>
        </div>
      </div>
    ),
    { ...ogSize }
  );
}
