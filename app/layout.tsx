import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

const sans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const serif = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
});

const title = "Ben Towers | Software Engineer";
const description = "Explore Ben Towers’ interactive bookshelf of software projects, work experience and favourite films, from coastal remote sensing to semantic search.";
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const siteUrl = process.env.SITE_URL || (host ? `https://${host}` : undefined);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl || `http://localhost:${process.env.PORT || 3000}`),
  alternates: siteUrl ? { canonical: "/" } : undefined,
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "Ben’s Bookshelf" },
  twitter: { card: "summary_large_image", title, description },
  icons: { icon: "/coastal-print.webp" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
