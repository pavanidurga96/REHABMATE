import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldOff } from "lucide-react";
import { BrandMark } from "../components/common/BrandMark";
import { getHomePathForUser, useAuth } from "../context/AuthContext";

export function UnauthorizedPage() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const reason = location.state?.reason;
  const isInactive = reason === "inactive" || user?.accountStatus === "inactive";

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
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-[2rem] border border-[var(--rm-border)] bg-white p-8 text-center shadow-[var(--rm-shadow-soft)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-700">
            <ShieldOff className="h-7 w-7" aria-hidden="true" />
          </div>

          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-[var(--rm-ink)]">
            {isInactive ? "Account Inactive" : "Access Restricted"}
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
            {isInactive
              ? "Your account is currently inactive and cannot access protected REHABMATE workspaces."
              : "Your current account role does not have permission to view this page."}
          </p>

          <div className="mt-7 flex flex-col gap-3">
            {user && !isInactive ? (
              <Link
                to={getHomePathForUser(user)}
                className="inline-flex items-center justify-center rounded-full bg-[var(--rm-primary)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--rm-primary-hover)]"
              >
                Return to My Workspace
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full bg-[var(--rm-primary)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--rm-primary-hover)]"
              >
                Sign In with Another Account
              </Link>
            )}

            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center rounded-full border border-[var(--rm-border-strong)] bg-white px-6 py-3 text-sm font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-page)]"
              >
                Log Out
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
