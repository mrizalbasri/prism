import type { Metadata } from "next";
import { JetBrains_Mono, Lexend } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted because next/font/google cannot set size-adjust. Afacad Flux has a small
// x-height, so it is scaled up to sit at the same visual size as the body font.
const afacadFlux = localFont({
  src: "./fonts/AfacadFlux-latin.woff2",
  variable: "--font-afacad",
  weight: "100 1000",
  declarations: [{ prop: "size-adjust", value: "118.5%" }],
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: process.env.APP_URL ? new URL(process.env.APP_URL) : undefined,
  title: 'PRISM — President Readiness in English Skill Measurement',
  description: 'Platform placement test Bahasa Inggris + modul pembelajaran mandiri berbasis AI untuk mahasiswa.',
  keywords: [
    "PRISM",
    "placement test bahasa inggris",
    "tes kemampuan bahasa inggris online",
    "platform belajar bahasa inggris berbasis ai",
    "prism english placement test",
    "latihan writing feedback ai",
    "latihan speaking bahasa inggris ai",
    "vocabulary flashcard mahasiswa",
    "edtech kampus indonesia",
    "english skill measurement",
    "president university english test"
  ],
  authors: [{ name: "PRISM Team" }],
  applicationName: "PRISM",
  openGraph: {
    title: "PRISM — AI-Powered English Placement Test & Learning Platform",
    description: "Platform placement test Bahasa Inggris dan modul pembelajaran mandiri berbasis AI untuk mahasiswa.",
    siteName: "PRISM",
    locale: "id_ID",
    type: "website",
  },
  icons: { icon: '/favicon.ico', apple: '/logo.webp' },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${afacadFlux.variable} ${lexend.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
