import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactElement } from "react";

function encode(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** Loads an SVG file so that generated images can draw it. The path starts at the project root. */
export async function svgFileUri(path: string): Promise<string> {
  return encode(await readFile(join(process.cwd(), path), "utf8"));
}

/** Does the same for an `<svg>` made of components, which generated images cannot read directly. */
export async function svgElementUri(svg: ReactElement): Promise<string> {
  // Next.js only allows this module in app code when it is loaded on demand.
  const { renderToStaticMarkup } = await import("react-dom/server");
  return encode(renderToStaticMarkup(svg));
}
