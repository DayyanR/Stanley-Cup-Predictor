"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Bracket" },
  { href: "/teams", label: "Teams" },
  { href: "/players", label: "Players" },
  { href: "/historical", label: "History" },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="sticky top-0 z-50 border-b border-rink-border glass px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🏒</span>
          <span className="font-bold text-white tracking-tight">
            Cup <span className="text-ice-400">Predictor</span>
          </span>
        </Link>
        <div className="flex gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium transition-all",
                path === l.href
                  ? "bg-ice-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-rink-light"
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
