import type { Metadata } from "next";
import { headers } from "next/headers";
import { Golos_Text, IBM_Plex_Mono, Literata } from "next/font/google";
import "./globals.css";

/**
 * Three type roles, per the «Тираж» direction:
 *   Literata      — display serif, headlines only (never on figures)
 *   Golos Text    — body copy and every number
 *   IBM Plex Mono — utility: registration marks, axis ticks, table columns
 */
const golos = Golos_Text({
  variable: "--face-body",
  subsets: ["cyrillic", "latin"],
  display: "swap",
});

const literata = Literata({
  variable: "--face-display",
  subsets: ["cyrillic", "latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--face-mono",
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host") ?? "localhost:3000";
  const protocol = incoming.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;
  const title = "ШЕФ — отчёт агентства 2026";
  const description = "Интерактивный отчёт по спецпроектам и избирательной кампании: охват, реакции, публикации и тренды.";
  return {
    title,
    description,
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
    openGraph: { title, description, type: "website", images: [{ url: `${origin}/og.png`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [`${origin}/og.png`] },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${golos.variable} ${literata.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
