import { AlertCircle, CheckCircle2, Info } from "lucide-react";

const STYLES = {
  error:
    "border-red-200 bg-red-50 text-red-900",
  warning:
    "border-amber-200 bg-[var(--rm-status-caution-bg)] text-[var(--rm-status-caution-text)]",
  success:
    "border-[#cde4d4] bg-[var(--rm-status-ready-bg)] text-[var(--rm-status-ready-text)]",
  info:
    "border-[var(--rm-border)] bg-[var(--rm-bg-mint-soft)] text-[var(--rm-primary)]",
};

const ICONS = {
  error: AlertCircle,
  warning: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

export function StatusBanner({ variant = "info", title, message }) {
  if (!message && !title) return null;
  const Icon = ICONS[variant] || Info;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
        STYLES[variant] || STYLES.info
      }`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {message && <p className={title ? "mt-0.5 text-xs opacity-90" : "font-medium"}>{message}</p>}
      </div>
    </div>
  );
}
