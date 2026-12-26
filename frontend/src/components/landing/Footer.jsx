import { BrandMark } from "../common/BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-[var(--rm-border)] bg-white py-8">
      <div className="rm-container flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-2.5">
          <BrandMark size={26} />
          <div>
            <p className="text-sm font-extrabold tracking-tight text-[var(--rm-ink)]">
              REHABMATE
            </p>
            <p className="text-xs text-[var(--rm-ink-muted)]">
              Tele-Rehabilitation &amp; Intelligent Movement Monitoring
            </p>
          </div>
        </div>

        <p className="max-w-xl text-xs leading-relaxed text-[var(--rm-ink-muted)]">
          Designed to support home physiotherapy under professional guidance.
          REHABMATE does not provide medical diagnoses, assess pain or strength,
          or replace licensed physiotherapists.
        </p>

        <div className="flex items-center gap-5 text-xs font-medium text-[var(--rm-ink-secondary)]">
          <a href="#modules" className="hover:text-[var(--rm-primary)]">
            Modules
          </a>
          <a href="#workflows" className="hover:text-[var(--rm-primary)]">
            Workflows
          </a>
          <a href="#scope" className="hover:text-[var(--rm-primary)]">
            Clinical Scope
          </a>
        </div>
      </div>
    </footer>
  );
}
