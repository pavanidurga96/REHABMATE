export function EmptyStateCard({
  icon: Icon,
  title,
  description,
  phaseNote,
  surfaceClass = "bg-[var(--rm-bg-page)]",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--rm-border-strong)] px-6 py-10 text-center ${surfaceClass}`}
    >
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--rm-border)] bg-white text-[var(--rm-primary)] shadow-xs">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
      <h3 className="mt-4 text-base font-bold text-[var(--rm-ink)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
        {description}
      </p>
      {phaseNote && (
        <span className="mt-4 inline-flex items-center rounded-full border border-[var(--rm-border)] bg-white px-3.5 py-1 text-xs font-semibold text-[var(--rm-primary)]">
          {phaseNote}
        </span>
      )}
    </div>
  );
}
