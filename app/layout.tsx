import type { Metadata, Viewport } from "next";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "@fontsource/newsreader/600.css";
import "@fontsource/newsreader/400-italic.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/caveat/400.css";
import "@fontsource/caveat/500.css";
import "./globals.css";
import { LETTER_CONFIG } from "@/data/letter";

export const metadata: Metadata = {
  title: LETTER_CONFIG.siteTitle,
  description: LETTER_CONFIG.siteDescription,
  openGraph: {
    title: LETTER_CONFIG.siteTitle,
    description: LETTER_CONFIG.siteDescription,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: LETTER_CONFIG.siteTitle,
    description: LETTER_CONFIG.siteDescription,
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F6F1E7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-paper text-ink selection:bg-sage-soft selection:text-ink">
        <div
          aria-hidden="true"
          className="paper-grain pointer-events-none fixed inset-0 z-50"
        />
        {children}
      </body>
    </html>
  );
}
