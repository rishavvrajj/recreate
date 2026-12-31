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
  title: "wabi",
  description:
    "I rebuild interfaces I admire to learn how they work. A 19-year-old developer blending analysis, design and engineering to make simple, personal tools.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://recreate-murex.vercel.app",
    siteName: "wabi",
    title: "wabi",
    description:
      "I rebuild interfaces I admire to learn how they work. A 19-year-old developer blending analysis, design and engineering to make simple, personal tools.",
    images: [
      {
        url: "/openGraph.png",
        width: 1200,
        height: 630,
        alt: "wabi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "wabi",
    description:
      "I rebuild interfaces I admire to learn how they work. A 19-year-old developer blending analysis, design and engineering to make simple, personal tools.",
    images: ["/openGraph.png"],
    creator: "@rishavvrajj",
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
