import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import type { ReactNode } from "react";
import { themeBootScript } from "@/features/settings/theme-boot";
import { Providers } from "./providers";
import "./globals.css";

// next/font downloads these at build time and serves them from the bundle,
// so they work offline inside the native app.
// Nunito (rounded) for everything people read and tap; Fredoka for titles and
// the two big numbers. Both are variable fonts, so every weight is available.
const ui = Nunito({ subsets: ["latin"], variable: "--font-ui", display: "swap" });
const rounded = Fredoka({ subsets: ["latin"], variable: "--font-rounded", display: "swap" });

export const metadata: Metadata = {
  title: "Nouri",
  description: "Food diary with Filipino dishes and serving sizes.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fafaf7",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // data-theme is set by themeBootScript before React loads, so the server
  // HTML and the live attribute differ on purpose.
  return (
    <html lang="en" className={`${ui.variable} ${rounded.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="bg-paper text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
