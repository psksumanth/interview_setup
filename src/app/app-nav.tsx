"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/pr-review", label: "PR Review" },
   { href: "/dsa", label: "DSA" },
    { href: "/", label: "System Design" },
];

export default function AppNav() {
  const pathname = usePathname();
  return (
    <nav className="sticky top-0 z-40 border-b border-black/10 bg-[#f0e6d3]/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1300px] items-center justify-between px-4 py-3 md:px-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#7a5c2e]">
          SD Studio
        </span>
        <div className="flex gap-1">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                pathname === link.href
                  ? "bg-[#1f1d1a] text-[#f2d8a7]"
                  : "text-[#352d20] hover:bg-[#e0d2bc]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
