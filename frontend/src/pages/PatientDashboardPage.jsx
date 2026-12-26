import { useEffect, useState } from "react";
import {
  Activity,
  CalendarClock,
  ClipboardList,
  LayoutDashboard,
  User,
} from "lucide-react";
import { EmptyStateCard } from "../components/common/EmptyStateCard";
import { StatusBanner } from "../components/common/StatusBanner";
import { DashboardShell } from "../components/layout/DashboardShell";
import { apiRequest } from "../services/apiClient";

const NAV_ITEMS = [
  { label: "Overview", href: "#welcome", icon: LayoutDashboard, active: true },
  { label: "Profile Summary", href: "#profile", icon: User },
  { label: "Assigned Exercises", href: "#exercises", icon: ClipboardList, badge: "Phase 4" },
  { label: "Recent Sessions", href: "#sessions", icon: CalendarClock, badge: "Phase 7" },
];

export function PatientDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const data = await apiRequest("/api/patient/dashboard", { method: "GET" });
        if (active) setDashboard(data);
      } catch (err) {
        if (active) setError(err.message || "Unable to load patient dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const profile = dashboard?.profileSummary;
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
                Your home rehabilitation workspace is ready. Once your
                physiotherapist assigns exercises in upcoming phases, your
                daily plan and session history will appear here.
              </p>
            </div>
            <span className="rounded-full bg-[var(--rm-status-ready-bg)] px-3.5 py-1.5 text-xs font-semibold capitalize text-[var(--rm-status-ready-text)]">
              Account: {dashboard?.welcome?.accountStatus || "active"}
            </span>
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
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--rm-ink)]">
              Assigned Exercises
            </h2>
            <span className="text-xs font-semibold text-[var(--rm-ink-muted)]">
              {dashboard?.assignedExercises?.length ?? 0} assigned
            </span>
          </div>
          <EmptyStateCard
            icon={ClipboardList}
            title="No exercises assigned yet"
            description="Your physiotherapist has not assigned exercises to your plan yet. Exercise prescriptions and instructions will be enabled in a later phase."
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
