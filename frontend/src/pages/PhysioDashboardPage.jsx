import { useEffect, useState } from "react";
import {
  ClipboardPlus,
  LayoutDashboard,
  Stethoscope,
  Users,
} from "lucide-react";
import { EmptyStateCard } from "../components/common/EmptyStateCard";
import { StatusBanner } from "../components/common/StatusBanner";
import { DashboardShell } from "../components/layout/DashboardShell";
import { apiRequest } from "../services/apiClient";

const NAV_ITEMS = [
  { label: "Overview", href: "#welcome", icon: LayoutDashboard, active: true },
  { label: "Patient Caseload", href: "#caseload", icon: Users, badge: "Phase 3" },
  { label: "Exercise Assignment", href: "#assignment", icon: ClipboardPlus, badge: "Phase 4" },
];

export function PhysioDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const data = await apiRequest("/api/physio/dashboard", { method: "GET" });
        if (active) setDashboard(data);
      } catch (err) {
        if (active) setError(err.message || "Unable to load physiotherapist dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const welcome = dashboard?.welcome;

  return (
    <DashboardShell roleLabel="Physiotherapist Workspace" navItems={NAV_ITEMS}>
      <div className="space-y-8">
        {error && <StatusBanner variant="error" message={error} />}

        {/* Welcome Section */}
        <section
          id="welcome"
          className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-[var(--rm-bg-mint-soft)] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--rm-primary)] shadow-xs">
                <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clinician Workspace</span>
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--rm-ink)] sm:text-3xl">
                {loading
                  ? "Loading clinician workspace..."
                  : `Welcome, ${welcome?.fullName || "Physiotherapist"}`}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
                {welcome?.specialization || welcome?.clinicName
                  ? `${welcome?.specialization || "Physiotherapy"} · ${
                      welcome?.clinicName || "Private Practice"
                    }`
                  : "Manage patient caseloads, exercise prescriptions, and session reviews as modules are rolled out."}
              </p>
            </div>
            <span className="rounded-full bg-[var(--rm-status-ready-bg)] px-3.5 py-1.5 text-xs font-semibold capitalize text-[var(--rm-status-ready-text)]">
              Verified: {welcome?.accountStatus || "active"}
            </span>
          </div>
        </section>

        {/* Patient Caseload Section (Genuine Empty State) */}
        <section
          id="caseload"
          className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[var(--rm-ink)]">
                Patient Caseload
              </h2>
              <p className="text-xs text-[var(--rm-ink-secondary)]">
                Patients assigned to your care will appear here.
              </p>
            </div>
            <span className="rounded-full bg-[var(--rm-bg-page)] px-3 py-1 text-xs font-semibold text-[var(--rm-ink-muted)]">
              {dashboard?.patients?.length ?? 0} patients
            </span>
          </div>

          <EmptyStateCard
            icon={Users}
            title="No patients in your caseload yet"
            description="Patient profile creation, linking, and caseload management will be introduced in Phase 3."
            phaseNote="Available in Phase 3"
          />
        </section>

        {/* Exercise Assignment Section (Phase 4 Structure Preview Only) */}
        <section
          id="assignment"
          className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rm-border)] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[var(--rm-ink)]">
                Exercise Assignment
              </h2>
              <p className="text-xs text-[var(--rm-ink-secondary)]">
                Prescribe exercises and configure repetitions, sets, and notes.
              </p>
            </div>
            <span className="rounded-full bg-[var(--rm-bg-sand-card)] px-3 py-1 text-xs font-semibold text-[var(--rm-status-caution-text)]">
              Scheduled for Phase 4
            </span>
          </div>

          <div className="mt-5">
            <StatusBanner
              variant="info"
              title="Exercise Assignment Coming in Phase 4"
              message={
                dashboard?.assignmentSection?.message ||
                "Exercise assignment and prescription tools will become active after patient management and the exercise library are added in Phase 3."
              }
            />
          </div>

          {/* Disabled structural preview only (no fake data) */}
          <div className="mt-5 grid gap-4 opacity-60 sm:grid-cols-3" aria-hidden="true">
            <div className="rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-3.5">
              <p className="text-xs font-semibold text-[var(--rm-ink-muted)]">
                Target Patient
              </p>
              <p className="mt-1 text-sm text-[var(--rm-ink-secondary)]">
                Select patient...
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-3.5">
              <p className="text-xs font-semibold text-[var(--rm-ink-muted)]">
                Library Exercise
              </p>
              <p className="mt-1 text-sm text-[var(--rm-ink-secondary)]">
                Select exercise...
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-3.5">
              <p className="text-xs font-semibold text-[var(--rm-ink-muted)]">
                Sets &amp; Repetitions
              </p>
              <p className="mt-1 text-sm text-[var(--rm-ink-secondary)]">
                Configured per patient...
              </p>
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
