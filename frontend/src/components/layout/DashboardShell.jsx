import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Menu, Shield, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { BrandMark } from "../common/BrandMark";

function NavItemRow({ item, onSelect }) {
  const Icon = item.icon;
  const className = `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium ${
    item.active
      ? "bg-[var(--rm-bg-mint-soft)] font-semibold text-[var(--rm-primary)]"
      : "text-[var(--rm-ink-secondary)] hover:bg-[var(--rm-bg-hero)] hover:text-[var(--rm-ink)]"
  }`;

  const content = (
    <>
      <span className="flex items-center gap-2.5">
        {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
        <span>{item.label}</span>
      </span>
      {item.badge && (
        <span className="rounded-full bg-[var(--rm-bg-page)] px-2 py-0.5 text-[10px] font-semibold text-[var(--rm-ink-muted)]">
          {item.badge}
        </span>
      )}
    </>
  );

  if (item.to) {
    return (
      <Link to={item.to} onClick={onSelect} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <a href={item.href} onClick={onSelect} className={className}>
      {content}
    </a>
  );
}

export function DashboardShell({
  roleLabel,
  navItems = [],
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const resolvedNavItems = navItems.map((item) => {
    if (item.active !== undefined) {
      return item;
    }
    if (!item.to) {
      return { ...item, active: false };
    }
    const baseTo = item.to.split("#")[0];
    const hasHash = item.to.includes("#");
    const isExactMatch = location.pathname === baseTo;
    const isPrefixMatch =
      baseTo !== "/patient" &&
      baseTo !== "/physio" &&
      location.pathname.startsWith(baseTo);
    const isActive = hasHash
      ? isExactMatch && location.hash === `#${item.to.split("#")[1]}`
      : isExactMatch && !location.hash || isPrefixMatch;
    return { ...item, active: isActive };
  });

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--rm-bg-page)] text-[var(--rm-ink)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--rm-border)] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandMark size={28} />
              <span className="text-lg font-extrabold tracking-tight text-[var(--rm-ink)]">
                REHABMATE
              </span>
            </Link>
            <span className="hidden rounded-full bg-[var(--rm-bg-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--rm-primary)] sm:inline-flex">
              {roleLabel}
            </span>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <div className="text-right">
              <p className="text-sm font-semibold text-[var(--rm-ink)]">
                {user?.fullName}
              </p>
              <p className="text-xs text-[var(--rm-ink-muted)]">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--rm-border-strong)] bg-white px-4 py-2 text-xs font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-hero)] disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{loggingOut ? "Signing out..." : "Log Out"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--rm-border)] bg-white text-[var(--rm-ink)] md:hidden"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close dashboard menu" : "Open dashboard menu"}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[var(--rm-border)] bg-white px-4 py-4 md:hidden">
            <div className="mb-3 border-b border-[var(--rm-border)] pb-3">
              <p className="text-sm font-semibold text-[var(--rm-ink)]">
                {user?.fullName}
              </p>
              <p className="text-xs text-[var(--rm-ink-muted)]">
                {roleLabel} · {user?.email}
              </p>
            </div>
            <nav className="flex flex-col gap-1.5" aria-label="Mobile dashboard navigation">
              {resolvedNavItems.map((item) => (
                <NavItemRow
                  key={item.label}
                  item={item}
                  onSelect={() => setMobileMenuOpen(false)}
                />
              ))}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--rm-primary)] px-4 py-2.5 text-sm font-semibold text-white"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{loggingOut ? "Signing out..." : "Log Out"}</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Grid: Sidebar + Content */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-4 shadow-[var(--rm-shadow-soft)]">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[var(--rm-ink-muted)]">
              Workspace
            </p>
            <nav className="mt-3 space-y-1" aria-label="Dashboard navigation">
              {resolvedNavItems.map((item) => (
                <NavItemRow key={item.label} item={item} />
              ))}
            </nav>

            <div className="mt-6 rounded-2xl bg-[var(--rm-bg-hero)] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--rm-primary)]">
                <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Clinical Guidance Notice</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--rm-ink-secondary)]">
                REHABMATE supports physiotherapy routines and does not diagnose
                medical conditions.
              </p>
            </div>
          </div>
        </aside>

        <main className="lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
