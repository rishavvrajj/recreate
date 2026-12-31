import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Study Series — Interfaces I admire, studied and rebuilt",
  description:
    "I reverse‑engineer designs I like and rebuild them to learn. 19‑year‑old full‑stack developer using business analysis, product design, and engineering to craft simple, personal tools.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://recreate-murex.vercel.app",
    siteName: "Rishav Raj",
    title: "Rishav Raj — reverse‑engineering designs to learn",
    description:
      "I reverse‑engineer designs I like and rebuild them to learn. 19‑year‑old full‑stack developer using business analysis, product design, and engineering to craft simple, personal tools.",
    images: [
      {
        url: "/openGraph.png",
        width: 1200,
        height: 630,
        alt: "rishav — reverse‑engineering designs to learn",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rishav Raj — reverse‑engineering designs to learn",
    description:
      "I reverse‑engineer designs I like and rebuild them to learn. 19‑year‑old full‑stack developer using business analysis, product design, and engineering to craft simple, personal tools.",
    images: ["/openGraph.png"],
    creator: "@rishavvrajj", // update if you have a different handle
  },
  keywords: [
    "Rishav Raj",
    "full-stack developer",
    "product designer",
    "business analyst",
    "React",
    "Next.js",
    "TypeScript",
    "AI engineer",
    "early-stage founder",
    "open source",
    "voice AI",
    "startup founder",
    "reverse engineering designs",
    "learning by building",
  ],
  authors: [{ name: "Rishav Raj", url: "https://github.com/rishavvrajj" }],
  category: "Technology",
  robots: "index, follow",
  alternates: {
    canonical: "https://recreate-murex.vercel.app",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}