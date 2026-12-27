import type { Metadata, Viewport } from "next";
import { Figtree, Titan_One } from "next/font/google";

import { SITE } from "@/config/site";

import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const titanOne = Titan_One({ variable: "--font-titan-one", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: `${SITE.name} | ${SITE.tagline}`,
  description: SITE.description,
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8b3a6" },
    { media: "(prefers-color-scheme: dark)", color: "#6b2f3b" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${titanOne.variable}`}>
      <body className="overflow-x-clip bg-page font-sans text-[17px]/normal text-ink">
        {children}
      </body>
    </html>
  );
}
