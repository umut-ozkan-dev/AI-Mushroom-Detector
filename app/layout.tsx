import type { Metadata } from "next";
import Link from "next/link";
import { Source_Sans_3 } from "next/font/google";
import { SiteNav } from "@/components/SiteNav";
import "./globals.css";

const sourceSans = Source_Sans_3({
  variable: "--font-sans-src",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mushroom notes",
  description:
    "Upload a mushroom photo and see one likely match with a similarity score, for learning.",
};

function MushroomMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <rect width="28" height="28" rx="6" fill="#2d6a4f" />
      <path
        d="M14 6c-4.2 0-7.5 2.8-7.5 6.2 0 2.1 1.1 3.9 2.8 5.1H6.5v1.2c0 .8.6 1.4 1.4 1.4h3.6v3.1h3v-3.1h3.6c.8 0 1.4-.6 1.4-1.4v-1.2h-2.8c1.7-1.2 2.8-3 2.8-5.1C21.5 8.8 18.2 6 14 6z"
        fill="#ffffff"
      />
    </svg>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sourceSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-page font-sans text-ink">
        <header className="sticky top-0 z-20 border-b border-line bg-surface">
          <div className="mx-auto flex h-14 max-w-[920px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
            <Link
              href="/"
              className="flex min-w-0 shrink items-center gap-2 text-[15px] font-semibold text-ink"
            >
              <MushroomMark />
              <span className="whitespace-nowrap">Mushroom notes</span>
            </Link>
            <SiteNav />
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}