import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import type { ReactNode } from "react";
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff9ec" },
    { media: "(prefers-color-scheme: dark)", color: "#1a201b" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${rounded.variable}`}>
      <body className="bg-paper text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
