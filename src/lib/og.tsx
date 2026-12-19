import { ImageResponse } from "next/og";
import { BANGLA_MARK } from "./og-bangla";

// Link previews share one look: the paper theme, a quiet frame, and a small painted landscape on the right.
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const PAPER = "#F5F0E6";
const INK = "#26221D";
const MUTED = "#6B6256";
const RUST = "#9E5236";
const MAT = "#FFFDF8";

// Google Fonts sends a TrueType file when asked without a browser user agent; only the letters used are fetched.
async function font(family: string, weight: number, text: string) {
  const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const source = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!source) return null;
  return (await fetch(source)).arrayBuffer();
}

type Card = { eyebrow: string; title: string; line?: string | null; foot?: string | null };

export async function ogCard({ eyebrow, title, line, foot }: Card) {
  const wordmark = "KHAYAL";
  const site = "khayal-art.vercel.app";
  const label = eyebrow.toUpperCase();
  const sans = `${label}${line ?? ""}${foot ?? ""}${site}`;
  const [display, body, mark] = await Promise.all([font("Cormorant Garamond", 500, title), font("Manrope", 500, sans), font("Italiana", 400, wordmark)]);
  const fonts = [
    display && { name: "Display", data: display, weight: 500 as const },
    body && { name: "Body", data: body, weight: 500 as const },
    mark && { name: "Mark", data: mark, weight: 400 as const },
  ].filter((entry) => entry !== null);
  const titleSize = title.length > 48 ? 58 : title.length > 28 ? 68 : 80;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: PAPER, padding: 28 }}>
        <div style={{ flex: 1, display: "flex", border: `2px solid rgba(158, 82, 54, 0.28)`, padding: "56px 64px", gap: 56 }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: "Body", fontSize: 20, letterSpacing: 5, color: RUST }}>{label}</div>
              <div style={{ fontFamily: "Display", fontSize: titleSize, lineHeight: 1.05, color: INK, marginTop: 22 }}>{title}</div>
              {line && <div style={{ fontFamily: "Body", fontSize: 28, lineHeight: 1.4, color: MUTED, marginTop: 22 }}>{line}</div>}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {foot && <div style={{ fontFamily: "Body", fontSize: 22, color: MUTED }}>{foot}</div>}
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ fontFamily: "Mark", fontSize: 40, letterSpacing: 4, color: INK }}>{wordmark}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={BANGLA_MARK.src} width={Math.round(BANGLA_MARK.width * 0.62)} height={Math.round(BANGLA_MARK.height * 0.62)} alt="" />
                <span style={{ fontFamily: "Body", fontSize: 20, color: MUTED, marginLeft: 12 }}>{site}</span>
              </div>
            </div>
          </div>
          <Painting />
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}

// A small river landscape in the site's colours, hung in a mat like the works on Khayal.
function Painting() {
  return (
    <div style={{ width: 340, display: "flex", background: MAT, padding: 20, border: "1px solid #E2D8C8", boxShadow: "0 18px 40px rgba(38, 34, 29, 0.12)" }}>
      <div style={{ flex: 1, display: "flex", position: "relative", overflow: "hidden", background: "linear-gradient(180deg, #EADFC9 0%, #F1E6D2 46%, #D9C9A8 100%)" }}>
        <div style={{ position: "absolute", left: 196, top: 58, width: 64, height: 64, borderRadius: 64, background: "#E0A270", opacity: 0.85 }} />
        <div style={{ position: "absolute", left: -60, top: 200, width: 300, height: 160, borderRadius: 150, background: "#8A9A74" }} />
        <div style={{ position: "absolute", left: 120, top: 220, width: 260, height: 150, borderRadius: 140, background: "#6F8463" }} />
        <div style={{ position: "absolute", left: -20, top: 300, width: 360, height: 70, background: "linear-gradient(180deg, #6E8C98 0%, #5C7A86 100%)" }} />
        <div style={{ position: "absolute", left: 40, top: 318, width: 120, height: 4, borderRadius: 4, background: "#D8E2E0", opacity: 0.7 }} />
        <div style={{ position: "absolute", left: 150, top: 336, width: 90, height: 3, borderRadius: 3, background: "#D8E2E0", opacity: 0.6 }} />
        <div style={{ position: "absolute", left: -20, top: 366, width: 360, height: 120, background: RUST, opacity: 0.85 }} />
      </div>
    </div>
  );
}
