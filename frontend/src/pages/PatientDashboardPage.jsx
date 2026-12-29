import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  ClipboardList,
  LayoutDashboard,
  Stethoscope,
  User,
  UserMinus,
  X,
} from "lucide-react";
import { EmptyStateCard } from "../components/common/EmptyStateCard";
import { StatusBanner } from "../components/common/StatusBanner";
import { DashboardShell } from "../components/layout/DashboardShell";
import { apiRequest } from "../services/apiClient";

const NAV_ITEMS = [
  { label: "Overview", to: "/patient", icon: LayoutDashboard },
  { label: "Care Team", href: "#connections", icon: Stethoscope },
  { label: "Exercise Library", to: "/exercises", icon: BookOpen },
  { label: "Profile Summary", href: "#profile", icon: User },
  { label: "Assigned Exercises", href: "#exercises", icon: ClipboardList, badge: "Phase 4" },
  { label: "Recent Sessions", href: "#sessions", icon: CalendarClock, badge: "Phase 7" },
];

export function PatientDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [busyConnectionId, setBusyConnectionId] = useState("");
  const [confirmRemoveId, setConfirmRemoveId] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const data = await apiRequest("/api/patient/dashboard", { method: "GET" });
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Unable to load patient dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleRespond(connectionId, action) {
    setBusyConnectionId(connectionId);
    setFeedback(null);
    setError("");
    try {
      const res = await apiRequest(
        `/api/patient/connections/${connectionId}/${action}`,
        { method: "PATCH" }
      );
      setFeedback({
        variant: "success",
        message:
          res.message ||
          (action === "accept"
            ? "Connection request accepted."
            : "Connection request rejected."),
      });
      await loadDashboard();
    } catch (err) {
      setFeedback({
        variant: "error",
        message: err.message || "Unable to update connection request.",
      });
    } finally {
      setBusyConnectionId("");
    }
  }

  async function handleRemoveConnection(connectionId) {
    setBusyConnectionId(connectionId);
    setFeedback(null);
    setError("");
    try {
      const res = await apiRequest(`/api/connections/${connectionId}`, {
        method: "DELETE",
      });
      setConfirmRemoveId("");
      setFeedback({
        variant: "info",
        message: res.message || "Connection removed.",
      });
      await loadDashboard();
    } catch (err) {
      setFeedback({
        variant: "error",
        message: err.message || "Unable to remove connection.",
      });
    } finally {
      setBusyConnectionId("");
    }
  }

  const profile = dashboard?.profileSummary;
  const pendingRequests = dashboard?.pendingRequests || [];
  const connectedPhysios = dashboard?.connectedPhysiotherapists || [];
  const memberDate = profile?.memberSince
    ? new Date(profile.memberSince).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

  return (
    <DashboardShell roleLabel="Patient Workspace" navItems={NAV_ITEMS}>
      <div className="space-y-8">
        {error && <StatusBanner variant="error" message={error} />}
        {feedback && (
          <StatusBanner variant={feedback.variant} message={feedback.message} />
        )}

        {/* Welcome Section */}
        <section
          id="welcome"
          className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-[var(--rm-bg-mint-card)] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--rm-primary)] shadow-xs">
                <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Patient Dashboard</span>
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--rm-ink)] sm:text-3xl">
                {loading
                  ? "Loading your workspace..."
                  : `Welcome, ${dashboard?.welcome?.fullName || "Patient"}`}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
                Connect with your physiotherapist, browse general reference
                exercises in the Exercise Library, and review your workspace.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[var(--rm-status-ready-bg)] px-3.5 py-1.5 text-xs font-semibold capitalize text-[var(--rm-status-ready-text)]">
                Account: {dashboard?.welcome?.accountStatus || "active"}
              </span>
              <Link
                to="/exercises"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--rm-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--rm-primary-hover)]"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exercise Library</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Incoming Connection Requests + Connected Physiotherapist */}
        <section id="connections" className="grid gap-6 lg:grid-cols-2">
          {/* Incoming Requests */}
          <div className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[var(--rm-ink)]">
                Incoming Connection Requests
              </h2>
              <span className="rounded-full bg-[var(--rm-bg-page)] px-3 py-1 text-xs font-semibold text-[var(--rm-ink-muted)]">
                {pendingRequests.length} pending
              </span>
            </div>

            {pendingRequests.length === 0 ? (
              <EmptyStateCard
                icon={Stethoscope}
                title="No incoming requests"
                description="When a verified physiotherapist requests to connect with your account, you can accept or reject it here."
              />
            ) : (
              <div className="space-y-3">
                {pendingRequests.map((reqItem) => {
                  const isBusy = busyConnectionId === reqItem.connectionId;
                  return (
                    <div
                      key={reqItem.connectionId}
                      className="rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-[var(--rm-ink)]">
                            {reqItem.physiotherapist?.fullName}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--rm-ink-secondary)]">
                            {[
                              reqItem.physiotherapist?.specialization,
                              reqItem.physiotherapist?.clinicName,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "Licensed Physiotherapist"}
                          </p>
                          <p className="mt-1 text-[11px] text-[var(--rm-ink-muted)]">
                            Requested{" "}
                            {new Date(reqItem.requestedAt).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleRespond(reqItem.connectionId, "accept")
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rm-primary)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--rm-primary-hover)] disabled:opacity-60"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Accept</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleRespond(reqItem.connectionId, "reject")
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rm-border-strong)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--rm-ink)] hover:bg-red-50 hover:text-red-800 disabled:opacity-60"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Connected Physiotherapist */}
          <div className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[var(--rm-ink)]">
                Connected Physiotherapist
              </h2>
              <span className="rounded-full bg-[var(--rm-bg-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--rm-primary)]">
                {connectedPhysios.length} connected
              </span>
            </div>

            {connectedPhysios.length === 0 ? (
              <EmptyStateCard
                icon={User}
                title="No physiotherapist connected"
                description="Share your registered REHABMATE email with your physiotherapist so they can send you a connection request."
              />
            ) : (
              <div className="space-y-3">
                {connectedPhysios.map((item) => {
                  const isConfirming = confirmRemoveId === item.connectionId;
                  const isBusy = busyConnectionId === item.connectionId;
                  return (
                    <div
                      key={item.connectionId}
                      className="rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-mint-card)]/45 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex rounded-full bg-[var(--rm-status-ready-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--rm-status-ready-text)]">
                            Connected
                          </span>
                          <p className="mt-1.5 text-base font-bold text-[var(--rm-ink)]">
                            {item.physiotherapist?.fullName}
                          </p>
                          <p className="text-xs text-[var(--rm-ink-secondary)]">
                            {[
                              item.physiotherapist?.specialization,
                              item.physiotherapist?.clinicName,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "Physiotherapist"}
                          </p>
                          <p className="mt-1 text-[11px] text-[var(--rm-ink-muted)]">
                            Connected since{" "}
                            {new Date(item.connectedAt).toLocaleDateString()}
                          </p>
                        </div>

                        {!isConfirming ? (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(item.connectionId)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-50"
                          >
                            <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5">
                            <span className="text-xs font-semibold text-red-900">
                              Disconnect?
                            </span>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleRemoveConnection(item.connectionId)
                              }
                              className="rounded-full bg-red-700 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
                            >
                              {isBusy ? "Removing..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmRemoveId("")}
                              className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--rm-ink)]"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Patient Profile Summary */}
        <section
          id="profile"
          className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]"
        >
          <h2 className="text-lg font-bold text-[var(--rm-ink)]">
            Profile Summary
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
              <p className="text-xs font-medium text-[var(--rm-ink-muted)]">Full Name</p>
              <p className="mt-1 text-sm font-bold text-[var(--rm-ink)]">
                {profile?.fullName || "—"}
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
              <p className="text-xs font-medium text-[var(--rm-ink-muted)]">Email</p>
              <p className="mt-1 truncate text-sm font-bold text-[var(--rm-ink)]">
                {profile?.email || "—"}
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
              <p className="text-xs font-medium text-[var(--rm-ink-muted)]">
                Rehabilitation Focus
              </p>
              <p className="mt-1 text-sm font-bold text-[var(--rm-ink)]">
                {profile?.rehabFocus || "Not specified"}
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
              <p className="text-xs font-medium text-[var(--rm-ink-muted)]">
                Member Since
              </p>
              <p className="mt-1 text-sm font-bold text-[var(--rm-ink)]">
                {memberDate}
              </p>
            </div>
          </div>
        </section>

        {/* Assigned Exercises (Genuine Empty State) */}
        <section
          id="exercises"
          className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--rm-ink)]">
              Assigned Exercises
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[var(--rm-ink-muted)]">
                {dashboard?.assignedExercises?.length ?? 0} assigned
              </span>
              <Link
                to="/exercises"
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--rm-primary)] hover:underline"
              >
                <span>Browse Library</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <EmptyStateCard
            icon={ClipboardList}
            title="No exercises assigned yet"
            description="Once your connected physiotherapist assigns exercises in Phase 4, your personalized plan will appear here."
            phaseNote="Available in Phase 4"
          />
        </section>

        {/* Recent Sessions (Genuine Empty State) */}
        <section
          id="sessions"
          className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--rm-ink)]">
              Recent Sessions
            </h2>
            <span className="text-xs font-semibold text-[var(--rm-ink-muted)]">
              {dashboard?.recentSessions?.length ?? 0} recorded
            </span>
          </div>
          <EmptyStateCard
            icon={CalendarClock}
            title="No sessions recorded yet"
            description="Completed home exercise sessions and summaries will appear here once camera-guided sessions and session history are introduced."
            phaseNote="Available in Phases 5–7"
            surfaceClass="bg-[var(--rm-bg-sand-card)]/45"
          />
        </section>
      </div>
    </DashboardShell>
  );
}
