import { ImageResponse } from "next/og";

import { svgFileUri } from "@/lib/svg-data-uri";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const mark = await svgFileUri("src/app/icon.svg");
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        background: "#f8b3a6",
      }}
    >
      <img src={mark} alt="" width={150} height={150} />
    </div>,
    size,
  );
}
