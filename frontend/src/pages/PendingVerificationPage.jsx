import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Clock, LogOut, RefreshCw, ShieldAlert } from "lucide-react";
import { BrandMark } from "../components/common/BrandMark";
import { StatusBanner } from "../components/common/StatusBanner";
import { getHomePathForUser, useAuth } from "../context/AuthContext";

export function PendingVerificationPage() {
  const { user, loading, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.accountStatus === "active" || user.role !== "physiotherapist") {
    return <Navigate to={getHomePathForUser(user)} replace />;
  }

  if (user.accountStatus === "inactive") {
    return <Navigate to="/unauthorized" state={{ reason: "inactive" }} replace />;
  }

  async function handleRefreshStatus() {
    setChecking(true);
    setStatusMessage("");
    try {
      const updatedUser = await refreshUser();
      if (updatedUser?.accountStatus === "active") {
        navigate("/physio", { replace: true });
      } else {
        setStatusMessage("Your account is still awaiting administrator verification.");
      }
    } finally {
      setChecking(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--rm-bg-hero)] text-[var(--rm-ink)]">
      <header className="border-b border-[var(--rm-border)]/70 bg-white/80 backdrop-blur-md">
        <div className="rm-container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="text-lg font-extrabold tracking-tight">REHABMATE</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--rm-border-strong)] bg-white px-4 py-2 text-xs font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-page)]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Log Out</span>
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg rounded-[2rem] border border-[var(--rm-border)] bg-white p-7 shadow-[var(--rm-shadow-soft)] sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--rm-status-caution-bg)] text-[var(--rm-status-caution-text)]">
            <Clock className="h-7 w-7" aria-hidden="true" />
          </div>

          <span className="mt-5 inline-flex rounded-full bg-[var(--rm-status-caution-bg)] px-3.5 py-1 text-xs font-semibold text-[var(--rm-status-caution-text)]">
            Verification Pending
          </span>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--rm-ink)] sm:text-3xl">
            Physiotherapist Account Awaiting Review
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
            Thank you for registering, <strong className="text-[var(--rm-ink)]">{user.fullName}</strong>.
            To protect patient safety, physiotherapist accounts remain in{" "}
            <strong className="text-[var(--rm-ink)]">pending</strong> status and
            cannot access clinical dashboards until approved by an administrator.
          </p>

          <div className="mt-6 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4 text-xs text-[var(--rm-ink-secondary)]">
            <div className="flex justify-between py-1">
              <span className="font-medium text-[var(--rm-ink-muted)]">Email</span>
              <span className="font-semibold text-[var(--rm-ink)]">{user.email}</span>
            </div>
            <div className="flex justify-between border-t border-[var(--rm-border)] py-1.5">
              <span className="font-medium text-[var(--rm-ink-muted)]">Account Status</span>
              <span className="font-semibold capitalize text-[var(--rm-status-caution-text)]">
                {user.accountStatus}
              </span>
            </div>
            {user.physioProfile?.clinicName && (
              <div className="flex justify-between border-t border-[var(--rm-border)] py-1.5">
                <span className="font-medium text-[var(--rm-ink-muted)]">Clinic</span>
                <span className="font-semibold text-[var(--rm-ink)]">
                  {user.physioProfile.clinicName}
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[var(--rm-bg-mint-card)] p-3.5 text-xs text-[var(--rm-ink-secondary)]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rm-primary)]" aria-hidden="true" />
            <span>
              Submitted license references are recorded for administrative review
              only and do not automatically activate clinical access.
            </span>
          </div>

          {statusMessage && (
            <div className="mt-4">
              <StatusBanner variant="info" message={statusMessage} />
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRefreshStatus}
              disabled={checking}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--rm-primary)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--rm-primary-hover)] disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${checking ? "animate-spin" : ""}`} aria-hidden="true" />
              <span>{checking ? "Checking..." : "Check Approval Status"}</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full border border-[var(--rm-border-strong)] bg-white px-5 py-3 text-sm font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-page)]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
