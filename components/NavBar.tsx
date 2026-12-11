"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  ImagePlus,
  ScanSearch,
  Info,
  ShieldCheck,
} from "lucide-react";

import iconPng from "@/app/icon.png";

const LINKS = [
  { href: "/", label: "Home", icon: House },
  { href: "/hide", label: "Hide", icon: ImagePlus },
  { href: "/extract", label: "Extract", icon: ScanSearch },
  { href: "/about", label: "About", icon: Info },
  { href: "/privacy", label: "Privacy", icon: ShieldCheck },
];

export default function NavBar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const activeIndex = Math.max(
    0,
    LINKS.findIndex((link) => isActive(link.href))
  );

  return (
    <>
      {/* Top Header (Unchanged) */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/70 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl shadow-lg shadow-pry-700/40 ring-1 ring-white/10">
              <Image
                src={iconPng}
                alt="PryKrypt logo"
                width={36}
                height={36}
                className="h-full w-full object-cover"
                priority
              />
            </span>

            <span className="leading-tight">
              <span className="block text-sm font-bold tracking-wide text-white">
                PryKrypt
              </span>
              <span className="hidden text-[10px] uppercase tracking-[0.18em] text-slate-400 sm:block">
                Hidden in Pixels
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 md:flex">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={[
                  "rounded-lg px-3 py-1.5 text-sm font-semibold transition",
                  isActive(link.href)
                    ? "bg-pry-600/25 text-pry-200 shadow-inner shadow-pry-500/20"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
                ].join(" ")}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_25px_rgba(59,130,246,0.18)] md:hidden"
      >
        {/* Sliding Concave Curved Bar Background with Continuous Blue Border */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="nav-curve-track flex h-full w-[200%]"
            style={{
              transform: `translateX(calc(-50% + ${activeIndex * 10}% + 5%))`,
            }}
          >
            {/* Left solid wing with blue top border */}
            <div className="h-full flex-1 border-t border-blue-500/50 bg-ink-950/95 backdrop-blur-2xl" />

            {/* Center SVG Concave Cutout with matching blue border */}
            <svg
              width="124"
              height="74"
              viewBox="0 0 124 74"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-full w-[124px] shrink-0"
              preserveAspectRatio="none"
            >
              <path
                d="M0 0H12C24 0 30 6 34 17C39 30 48.5 39 62 39C75.5 39 85 30 90 17C94 6 100 0 112 0H124V74H0V0Z"
                className="fill-ink-950/95"
              />
              <path
                d="M0 0.5H12C24 0.5 30 6.5 34 17.5C39 30.5 48.5 39.5 62 39.5C75.5 39.5 85 30.5 90 17.5C94 6.5 100 0.5 112 0.5H124"
                stroke="rgba(59, 130, 246, 0.5)"
                strokeWidth="1.2"
              />
            </svg>

            {/* Right solid wing with blue top border */}
            <div className="h-full flex-1 border-t border-blue-500/50 bg-ink-950/95 backdrop-blur-2xl" />
          </div>
        </div>

        {/* Navigation Items */}
        <div className="relative mx-auto flex h-[74px] max-w-lg items-end px-1">
          {LINKS.map((link) => {
            const active = isActive(link.href);
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-end pb-2 text-[10px] font-medium transition-colors duration-300",
                  active
                    ? "text-pry-200"
                    : "text-slate-500 hover:text-slate-300",
                ].join(" ")}
              >
                {/* Active Circle seated inside the curve pocket */}
                <span
                  className={[
                    "flex items-center justify-center rounded-full transition-all duration-400",
                    active
                      ? "nav-active-orb mb-1 h-10 w-10 -translate-y-2.5 bg-gradient-to-br from-pry-500 to-pry-700 text-white shadow-[0_6px_16px_rgba(124,58,237,0.4)] ring-1 ring-blue-400/50"
                      : "mb-1 h-7 w-7 translate-y-0 text-slate-400",
                  ].join(" ")}
                >
                  <Icon size={active ? 18 : 20} strokeWidth={active ? 2.3 : 1.8} />
                </span>

                {/* Label shown for both active and inactive items */}
                <span
                  className={[
                    "truncate transition-all duration-300",
                    active
                      ? "font-semibold text-pry-200 opacity-100"
                      : "opacity-75",
                  ].join(" ")}
                >
                  {link.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      <style jsx>{`
        .nav-curve-track {
          transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }

        .nav-active-orb {
          animation: orb-settle 450ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        @keyframes orb-settle {
          0% {
            transform: translateY(0) scale(0.75);
          }
          60% {
            transform: translateY(-11px) scale(1.06);
          }
          100% {
            transform: translateY(-10px) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nav-curve-track,
          .nav-active-orb {
            animation: none;
            transition: none;
          }
        }
      `}</style>
    </>
  );
}