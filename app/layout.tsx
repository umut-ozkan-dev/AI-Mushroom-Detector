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
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo/mark.svg"
                alt=""
                width={24}
                height={24}
                className="h-6 w-6 shrink-0"
              />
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