"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Identify" },
  { href: "/history", label: "History" },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="flex shrink-0 gap-3 whitespace-nowrap text-sm sm:gap-6">
      {links.map((link) => {
        const active =
          link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex h-14 items-center border-b-2 px-0.5 ${
              active
                ? "border-forest font-medium text-forest"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}