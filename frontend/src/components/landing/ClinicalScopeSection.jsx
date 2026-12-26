import {
  Accessibility,
  EyeOff,
  LayoutGrid,
  ShieldCheck,
} from "lucide-react";

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Supportive, Not Diagnostic",
    description:
      "Tracks selected joint angles and supported form deviations—never diagnoses injuries, pain, or internal conditions.",
  },
  {
    icon: EyeOff,
    title: "Honest Camera Limits",
    description:
      "Accounts for lighting, camera placement, and partial body visibility instead of guessing obscured movements.",
  },
  {
    icon: Accessibility,
    title: "Calm Patient Experience",
    description:
      "Large counters, plain instructions, and low-clutter screens built for users who are not technically comfortable.",
  },
  {
    icon: LayoutGrid,
    title: "Unified Design System",
    description:
      "Consistent typography, spacing, and visual hierarchy carried across dashboards, sessions, and clinical reviews.",
  },
];

export function ClinicalScopeSection() {
  return (
    <section id="scope" className="py-16 md:py-24">
      <div className="rm-container grid gap-10 lg:grid-cols-12 lg:gap-8">
        {/* Intro Column */}
        <div className="lg:col-span-4">
          <span className="inline-flex items-center rounded-full border border-[var(--rm-border)] bg-white px-3.5 py-1 text-xs font-semibold text-[var(--rm-ink-secondary)]">
            Clinical Scope &amp; Design Principles
          </span>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.02em] text-[var(--rm-ink)]">
            Built to Support Care, Responsibly
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
            REHABMATE is designed around real physiotherapy workflows. It
            avoids unvalidated accuracy claims and keeps clinical judgement
            strictly with the physiotherapist.
          </p>
        </div>

        {/* 4 Principle Columns */}
        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
          {PRINCIPLES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex flex-col">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--rm-bg-icon-warm)] text-[var(--rm-primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-[var(--rm-ink)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--rm-ink-secondary)]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
