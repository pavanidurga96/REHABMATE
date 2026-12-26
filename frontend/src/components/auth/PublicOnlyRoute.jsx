import { Navigate } from "react-router-dom";
import { getHomePathForUser, useAuth } from "../../context/AuthContext";

export function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--rm-bg-page)] px-4">
        <div className="rounded-3xl border border-[var(--rm-border)] bg-white px-8 py-6 text-center shadow-[var(--rm-shadow-soft)]">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-3 border-[var(--rm-bg-mint-soft)] border-t-[var(--rm-primary)]" />
          <p className="mt-3 text-sm font-medium text-[var(--rm-ink-secondary)]">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to={getHomePathForUser(user)} replace />;
  }

  return children;
}
