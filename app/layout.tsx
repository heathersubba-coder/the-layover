import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Figtree } from "next/font/google";
import "./globals.css";

const bodoniModa = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.layoverbook.com"),
  title: "The Layover — a private address book of the world",
  description:
    "An invite-only travel address book: restaurants, shops and hidden corners, recommended by friends you trust.",
  openGraph: {
    title: "The Layover",
    description: "A private address book of the world. Invitation only.",
    siteName: "The Layover",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "The Layover", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#1a1114",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${bodoniModa.variable} ${figtree.variable}`}>
      <body>{children}</body>
    </html>
  );
}
