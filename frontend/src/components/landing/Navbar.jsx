import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandMark } from "../common/BrandMark";

const NAV_LINKS = [
  { label: "Home", href: "#top", active: true },
  { label: "Modules", href: "#modules" },
  { label: "Workflows", href: "#workflows" },
  { label: "Clinical Scope", href: "#scope" },
  { label: "Roadmap", href: "#roadmap" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rm-border)]/70 bg-[var(--rm-bg-hero)]/90 backdrop-blur-md">
      <div className="rm-container flex h-20 items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5 focus:outline-none">
          <BrandMark size={32} />
          <span className="text-xl font-extrabold tracking-tight text-[var(--rm-ink)]">
            REHABMATE
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`relative py-1 text-sm font-medium transition-colors ${
                item.active
                  ? "font-semibold text-[var(--rm-primary)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:rounded-full after:bg-[var(--rm-primary)]"
                  : "text-[var(--rm-ink-secondary)] hover:text-[var(--rm-primary)]"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="#workflows"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--rm-primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[var(--rm-primary-hover)]"
          >
            <span>Explore Roles</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--rm-border)] bg-white text-[var(--rm-ink)] md:hidden"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--rm-border)] bg-white px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2 text-sm font-medium ${
                  item.active
                    ? "bg-[var(--rm-bg-mint-soft)] font-semibold text-[var(--rm-primary)]"
                    : "text-[var(--rm-ink-secondary)] hover:bg-[var(--rm-bg-hero)]"
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#workflows"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--rm-primary)] px-5 py-3 text-sm font-semibold text-white"
            >
              <span>Explore Roles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
