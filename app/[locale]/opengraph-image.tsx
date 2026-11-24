import { ImageResponse } from "next/og";
import { getDictionary } from "@/content";
import { person } from "@/content/shared";
import { hasLocale, plain } from "@/lib/i18n";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Aldian Yohanes";

export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getDictionary(hasLocale(locale) ? locale : "en");
  // Colors mirror the light tokens in design-system/tokens.css; an image cannot read CSS variables.
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 36,
          background: "#F2F1EE",
          color: "#1B1B1A",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: 48,
            border: "6px double #8E8B84",
          }}
        >
          <div style={{ fontSize: 112, lineHeight: 1, letterSpacing: -3 }}>{person.name}</div>
          <div style={{ marginTop: 24, fontSize: 36, color: "#5F5D58" }}>{plain(t.og.tagline)}</div>
          <div style={{ marginTop: 36, width: 160, height: 4, background: "#3D5A80" }} />
        </div>
      </div>
    ),
    size,
  );
}
