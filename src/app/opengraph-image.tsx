import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { MascotArt } from "@/components/mascot-art";
import { COINS } from "@/config/coins";
import { SITE } from "@/config/site";
import { formatMonth } from "@/lib/calendar";
import { formatMoney } from "@/lib/format";
import { moodFor } from "@/lib/mood";
import { DEFAULT_SCENARIO } from "@/lib/scenario";
import { simulate } from "@/lib/simulate";
import { svgElementUri, svgFileUri } from "@/lib/svg-data-uri";

export const alt = `${SITE.name}. ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ShareImage() {
  const [coin] = COINS;
  const { worth, multiple } = simulate({ ...DEFAULT_SCENARIO, coin: coin.id });
  const [logo, mascot, titanOne] = await Promise.all([
    svgFileUri("src/app/icon.svg"),
    svgElementUri(
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" width={450} height={472}>
        <MascotArt mood={moodFor(multiple)} colors={coin.colors} />
      </svg>,
    ),
    readFile(join(process.cwd(), "assets/TitanOne-Regular.ttf")),
  ]);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "flex-end",
        justifyContent: "space-between",
        padding: "56px 56px 0 72px",
        background: "#f8b3a6",
        borderBottom: "16px solid #2a1a1f",
        color: "#2a1a1f",
        fontFamily: "Titan One",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: 620, height: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 48 }}>
          <img src={logo} alt="" width={84} height={84} />
          {SITE.name}
        </div>
        <div style={{ marginTop: 52, fontSize: 48, lineHeight: 1.3 }}>
          {`If I'd put $${DEFAULT_SCENARIO.amount} a month into ${coin.name} since ${formatMonth(DEFAULT_SCENARIO.start)}, I'd have`}
        </div>
        <div style={{ marginTop: 12, fontSize: 124 }}>{formatMoney(worth)}</div>
      </div>
      <img src={mascot} alt="" width={450} height={472} />
    </div>,
    { ...size, fonts: [{ name: "Titan One", data: titanOne, weight: 400 }] },
  );
}
