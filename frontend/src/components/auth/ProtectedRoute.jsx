import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--rm-bg-page)] px-4">
      <div className="rounded-3xl border border-[var(--rm-border)] bg-white px-8 py-6 text-center shadow-[var(--rm-shadow-soft)]">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-3 border-[var(--rm-bg-mint-soft)] border-t-[var(--rm-primary)]" />
        <p className="mt-3 text-sm font-medium text-[var(--rm-ink-secondary)]">
          Checking your session...
        </p>
      </div>
    </div>
  );
}

export function ProtectedRoute({
  children,
  allowedRoles,
  requireActive = true,
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (user.accountStatus === "inactive") {
    return (
      <Navigate
        to="/unauthorized"
        state={{ reason: "inactive" }}
        replace
      />
    );
  }

  if (
    requireActive &&
    user.role === "physiotherapist" &&
    user.accountStatus === "pending"
  ) {
    return <Navigate to="/pending-verification" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to="/unauthorized"
        state={{ reason: "role_mismatch" }}
        replace
      />
    );
  }

  return children;
}
