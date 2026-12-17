import Link from "next/link";
import type { Locale } from "@/lib/i18n";

export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect width="64" height="64" rx="16" fill="#2F3E4E" />
      <path
        d="M32 9l5.2 7.4 8.9-1.8-1.8 8.9L51.7 29l-7.4 5.2 1.8 8.9-8.9-1.8L32 48.7l-5.2-7.4-8.9 1.8 1.8-8.9L12.3 29l7.4-5.2-1.8-8.9 8.9 1.8z"
        fill="none"
        stroke="#D9B88C"
        strokeWidth="2"
      />
      <circle cx="32" cy="22" r="3" fill="#D9B88C" />
      <path d="M21 31c0 7 5 11 11 11s11-4 11-11" fill="none" stroke="#F7F1EA" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ locale, name, tone = "dark" }: { locale: Locale; name: string; tone?: "dark" | "light" }) {
  return (
    <Link href={`/${locale}`} className="group inline-flex items-center gap-3 rounded-lg">
      <LogoMark className="h-10 w-10 transition-transform duration-300 group-hover:rotate-6" />
      <span className={`text-lg font-extrabold ${tone === "dark" ? "text-navy" : "text-ivory"}`}>{name}</span>
    </Link>
  );
}
