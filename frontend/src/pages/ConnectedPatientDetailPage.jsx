import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  ClipboardPlus,
  FileText,
  LayoutDashboard,
  User,
  UserMinus,
  Users,
} from "lucide-react";
import { StatusBanner } from "../components/common/StatusBanner";
import { DashboardShell } from "../components/layout/DashboardShell";
import { AssessmentsSection } from "../components/physio/AssessmentsSection";
import { AssignmentsSection } from "../components/physio/AssignmentsSection";
import { PlansSection } from "../components/physio/PlansSection";
import { apiRequest } from "../services/apiClient";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/physio", icon: LayoutDashboard, active: false },
  { label: "Patient Caseload", to: "/physio#caseload", icon: Users, active: true },
  { label: "Assessments", href: "#assessments", icon: ClipboardList },
  { label: "Rehabilitation Plans", href: "#plans", icon: FileText },
  { label: "Exercise Prescriptions", href: "#assignments", icon: ClipboardPlus },
  { label: "Exercise Library", to: "/exercises", icon: BookOpen, active: false },
];

export function ConnectedPatientDetailPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [plans, setPlans] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [removing, setRemoving] = useState(false);

  const loadClinicalRecords = useCallback(async () => {
    try {
      const [assessRes, plansRes, assignRes] = await Promise.all([
        apiRequest(`/api/patients/${patientId}/assessments`, { method: "GET" }),
        apiRequest(`/api/patients/${patientId}/plans`, { method: "GET" }),
        apiRequest(`/api/patients/${patientId}/assignments`, { method: "GET" }),
      ]);
      setAssessments(assessRes.assessments || []);
      setPlans(plansRes.plans || []);
      setAssignments(assignRes.assignments || []);
    } catch (err) {
      setError(err.message || "Unable to load patient clinical records.");
    }
  }, [patientId]);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest(`/api/physio/patients/${patientId}`, {
          method: "GET",
        });
        if (!active) return;
        setPatient(data.patient);
        await loadClinicalRecords();
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load patient profile.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAll();
    return () => {
      active = false;
    };
  }, [patientId, loadClinicalRecords]);

  async function handleRemoveConnection() {
    if (!patient?.connectionId) return;
    setRemoving(true);
    setError("");
    try {
      await apiRequest(`/api/connections/${patient.connectionId}`, {
        method: "DELETE",
      });
      navigate("/physio", { replace: true });
    } catch (err) {
      setError(err.message || "Failed to remove connection.");
      setRemoving(false);
    }
  }

  return (
    <DashboardShell roleLabel="Physiotherapist Workspace" navItems={NAV_ITEMS}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/physio#caseload"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--rm-border-strong)] bg-white px-4 py-2 text-xs font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-hero)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Caseload</span>
          </Link>
        </div>

        {error && <StatusBanner variant="error" message={error} />}

        {loading ? (
          <div className="h-56 animate-pulse rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6" />
        ) : (
          patient && (
            <>
              <section className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)] sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--rm-border)] pb-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--rm-bg-mint-soft)] text-[var(--rm-primary)]">
                      <User className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="inline-flex rounded-full bg-[var(--rm-status-ready-bg)] px-3 py-0.5 text-xs font-semibold text-[var(--rm-status-ready-text)]">
                        Connected Patient
                      </span>
                      <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[var(--rm-ink)]">
                        {patient.fullName}
                      </h1>
                    </div>
                  </div>

                  {!confirmRemove ? (
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(true)}
                      className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100"
                    >
                      <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove Connection</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2">
                      <span className="text-xs font-semibold text-red-900">
                        Revoke caseload access?
                      </span>
                      <button
                        type="button"
                        disabled={removing}
                        onClick={handleRemoveConnection}
                        className="rounded-full bg-red-700 px-3 py-1 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                      >
                        {removing ? "Removing..." : "Confirm"}
                      </button>
                      <button
                        type="button"
                        disabled={removing}
                        onClick={() => setConfirmRemove(false)}
                        className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--rm-ink)]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
                    <p className="text-xs font-medium text-[var(--rm-ink-muted)]">Email</p>
                    <p className="mt-1 truncate text-sm font-bold text-[var(--rm-ink)]">
                      {patient.email}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
                    <p className="text-xs font-medium text-[var(--rm-ink-muted)]">
                      Rehabilitation Focus
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--rm-ink)]">
                      {patient.rehabFocus || "Not specified"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
                    <p className="text-xs font-medium text-[var(--rm-ink-muted)]">
                      Age Group
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--rm-ink)]">
                      {patient.ageGroup || "Not specified"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
                    <p className="text-xs font-medium text-[var(--rm-ink-muted)]">
                      Connected Since
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--rm-ink)]">
                      {patient.connectedAt
                        ? new Date(patient.connectedAt).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>
                </div>
              </section>

              <AssessmentsSection
                patientId={patientId}
                assessments={assessments}
                onChanged={loadClinicalRecords}
              />

              <PlansSection
                patientId={patientId}
                assessments={assessments}
                plans={plans}
                onChanged={loadClinicalRecords}
              />

              <AssignmentsSection
                patientId={patientId}
                plans={plans}
                assignments={assignments}
                onChanged={loadClinicalRecords}
              />
            </>
          )
        )}
      </div>
    </DashboardShell>
  );
}
