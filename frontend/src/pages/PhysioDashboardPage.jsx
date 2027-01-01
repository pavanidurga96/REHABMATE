import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  ClipboardPlus,
  Clock,
  FileText,
  LayoutDashboard,
  Search,
  Send,
  Stethoscope,
  UserCheck,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import { EmptyStateCard } from "../components/common/EmptyStateCard";
import { StatusBanner } from "../components/common/StatusBanner";
import { DashboardShell } from "../components/layout/DashboardShell";
import { apiRequest } from "../services/apiClient";

const NAV_ITEMS = [
  { label: "Overview", to: "/physio", icon: LayoutDashboard },
  { label: "Patient Management", href: "#caseload", icon: Users },
  { label: "Assessments", href: "#clinical-workspace", icon: ClipboardList },
  { label: "Rehabilitation Plans", href: "#clinical-workspace", icon: FileText },
  { label: "Exercise Prescriptions", href: "#clinical-workspace", icon: ClipboardPlus },
  { label: "Exercise Library", to: "/exercises", icon: BookOpen },
];

export function PhysioDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [searchEmail, setSearchEmail] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchDone, setSearchDone] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState("");
  const [sendingRequest, setSendingRequest] = useState(false);

  const [confirmRemoveId, setConfirmRemoveId] = useState("");
  const [removingId, setRemovingId] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const data = await apiRequest("/api/physio/dashboard", { method: "GET" });
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Unable to load physiotherapist dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleSearchPatient(e) {
    e.preventDefault();
    setSearchError("");
    setFeedback(null);
    setSearchDone(false);

    const trimmed = searchEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setSearchError("Please enter a valid patient email address.");
      return;
    }

    setSearching(true);
    try {
      const data = await apiRequest(
        `/api/physio/patients/search?email=${encodeURIComponent(trimmed)}`,
        { method: "GET" }
      );
      setSearchResult(data.patient);
      setSearchDone(true);
    } catch (err) {
      setSearchError(err.message || "Unable to search for patient.");
      setSearchResult(null);
    } finally {
      setSearching(false);
    }
  }

  async function handleSendConnectionRequest(patientId) {
    setSendingRequest(true);
    setFeedback(null);
    setSearchError("");
    try {
      const data = await apiRequest("/api/physio/connections", {
        method: "POST",
        body: { patientId },
      });
      setFeedback({
        variant: "success",
        message: data.message || "Connection request sent.",
      });
      setSearchResult((prev) =>
        prev
          ? {
              ...prev,
              connectionStatus: "pending",
              connectionId: data.connection?.connectionId || null,
            }
          : prev
      );
      await loadDashboard();
    } catch (err) {
      setFeedback({
        variant: "error",
        message: err.message || "Unable to send connection request.",
      });
    } finally {
      setSendingRequest(false);
    }
  }

  async function handleRemoveOrCancel(connectionId) {
    setRemovingId(connectionId);
    setFeedback(null);
    try {
      const data = await apiRequest(`/api/connections/${connectionId}`, {
        method: "DELETE",
      });
      setConfirmRemoveId("");
      setFeedback({
        variant: "info",
        message: data.message || "Connection updated.",
      });
      await loadDashboard();
      if (searchResult?.connectionId === connectionId) {
        setSearchResult((prev) =>
          prev ? { ...prev, connectionStatus: "none", connectionId: null } : prev
        );
      }
    } catch (err) {
      setFeedback({
        variant: "error",
        message: err.message || "Unable to update connection.",
      });
    } finally {
      setRemovingId("");
    }
  }

  const welcome = dashboard?.welcome;
  const connectedPatients = dashboard?.patients || [];
  const pendingRequests = dashboard?.pendingRequests || [];

  return (
    <DashboardShell roleLabel="Physiotherapist Workspace" navItems={NAV_ITEMS}>
      <div className="space-y-8">
        {error && <StatusBanner variant="error" message={error} />}
        {feedback && (
          <StatusBanner variant={feedback.variant} message={feedback.message} />
        )}

        {/* Welcome & Real Caseload Totals */}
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
                  : "Connect with patients by email, review patient profiles, and browse the Exercise Library."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[var(--rm-status-ready-bg)] px-3.5 py-1.5 text-xs font-semibold capitalize text-[var(--rm-status-ready-text)]">
                Verified: {welcome?.accountStatus || "active"}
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

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--rm-ink-muted)]">
                Connected Patients
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[var(--rm-primary)]">
                {connectedPatients.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--rm-border)] bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--rm-ink-muted)]">
                Pending Outgoing Requests
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[var(--rm-ink)]">
                {pendingRequests.length}
              </p>
            </div>
          </div>
        </section>

        {/* Patient Management: Search & Send Connection Request */}
        <section
          id="caseload"
          className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]"
        >
          <div className="border-b border-[var(--rm-border)] pb-4">
            <h2 className="text-lg font-bold text-[var(--rm-ink)]">
              Patient Management
            </h2>
            <p className="mt-1 text-xs text-[var(--rm-ink-secondary)]">
              Search for an active patient by their exact registered email
              address and send a connection request.
            </p>
          </div>

          <form
            onSubmit={handleSearchPatient}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
            noValidate
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rm-ink-muted)]"
                aria-hidden="true"
              />
              <input
                type="email"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="Enter patient's registered email..."
                aria-label="Search patient by registered email"
                className="w-full rounded-2xl border border-[var(--rm-border-strong)] bg-[var(--rm-bg-page)] py-3 pl-10 pr-4 text-sm text-[var(--rm-ink)] placeholder:text-[var(--rm-ink-muted)] focus:border-[var(--rm-primary)] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--rm-primary)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--rm-primary-hover)] disabled:opacity-60"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{searching ? "Searching..." : "Find Patient"}</span>
            </button>
          </form>

          {searchError && (
            <div className="mt-4">
              <StatusBanner variant="error" message={searchError} />
            </div>
          )}

          {searchDone && !searchResult && (
            <div className="mt-4">
              <StatusBanner
                variant="info"
                message="No active patient account matched that exact email address."
              />
            </div>
          )}

          {searchResult && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-mint-card)]/60 p-4">
              <div>
                <p className="text-sm font-bold text-[var(--rm-ink)]">
                  {searchResult.fullName}
                </p>
                <p className="text-xs text-[var(--rm-ink-secondary)]">
                  {searchResult.maskedEmail}
                  {searchResult.rehabFocus
                    ? ` · Focus: ${searchResult.rehabFocus}`
                    : ""}
                </p>
              </div>

              {searchResult.connectionStatus === "none" ? (
                <button
                  type="button"
                  disabled={sendingRequest}
                  onClick={() => handleSendConnectionRequest(searchResult.id)}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--rm-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--rm-primary-hover)] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {sendingRequest ? "Sending..." : "Send Connection Request"}
                  </span>
                </button>
              ) : searchResult.connectionStatus === "pending" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rm-status-caution-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--rm-status-caution-text)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Request Pending</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rm-status-ready-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--rm-status-ready-text)]">
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Already Connected</span>
                </span>
              )}
            </div>
          )}

          {/* Connected Patients List */}
          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[var(--rm-ink)]">
                Connected Patients
              </h3>
              <span className="text-xs font-semibold text-[var(--rm-ink-muted)]">
                {connectedPatients.length} connected
              </span>
            </div>

            {connectedPatients.length === 0 ? (
              <EmptyStateCard
                icon={Users}
                title="No connected patients yet"
                description="Search for a patient by email above and send a connection request. Once accepted, they will appear in your caseload."
              />
            ) : (
              <div className="space-y-3">
                {connectedPatients.map((patient) => {
                  const isConfirming = confirmRemoveId === patient.connectionId;
                  const isBusy = removingId === patient.connectionId;
                  return (
                    <div
                      key={patient.connectionId}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-[var(--rm-ink)]">
                          {patient.fullName}
                        </p>
                        <p className="text-xs text-[var(--rm-ink-secondary)]">
                          {patient.email}
                          {patient.rehabFocus
                            ? ` · Focus: ${patient.rehabFocus}`
                            : ""}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--rm-ink-muted)]">
                          Connected{" "}
                          {new Date(patient.connectedAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/physio/patients/${patient.patientId}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rm-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--rm-primary-hover)]"
                        >
                          <span>View Profile</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>

                        {!isConfirming ? (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmRemoveId(patient.connectionId)
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-800 hover:bg-red-50"
                          >
                            <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1">
                            <span className="text-xs font-semibold text-red-900">
                              Remove?
                            </span>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleRemoveOrCancel(patient.connectionId)
                              }
                              className="rounded-full bg-red-700 px-2.5 py-0.5 text-xs font-semibold text-white"
                            >
                              {isBusy ? "..." : "Yes"}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmRemoveId("")}
                              className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[var(--rm-ink)]"
                            >
                              No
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

          {/* Pending Outgoing Requests */}
          <div className="mt-8 border-t border-[var(--rm-border)] pt-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[var(--rm-ink)]">
                Pending Outgoing Requests
              </h3>
              <span className="text-xs font-semibold text-[var(--rm-ink-muted)]">
                {pendingRequests.length} pending
              </span>
            </div>

            {pendingRequests.length === 0 ? (
              <p className="text-xs text-[var(--rm-ink-muted)]">
                No pending outgoing connection requests.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pendingRequests.map((reqItem) => {
                  const isBusy = removingId === reqItem.connectionId;
                  return (
                    <div
                      key={reqItem.connectionId}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-sand-card)]/40 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[var(--rm-ink)]">
                          {reqItem.fullName}
                        </p>
                        <p className="text-xs text-[var(--rm-ink-secondary)]">
                          {reqItem.maskedEmail} · Requested{" "}
                          {new Date(reqItem.requestedAt).toLocaleDateString()}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemoveOrCancel(reqItem.connectionId)}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--rm-border-strong)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--rm-ink)] hover:bg-red-50 hover:text-red-800 disabled:opacity-60"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isBusy ? "Cancelling..." : "Cancel Request"}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Clinical Workspace: Assessments, Plans & Exercise Prescriptions */}
        <section
          id="clinical-workspace"
          className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rm-border)] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[var(--rm-ink)]">
                Assessments, Plans &amp; Exercise Prescriptions
              </h2>
              <p className="text-xs text-[var(--rm-ink-secondary)]">
                Select a connected patient to record assessments, manage
                rehabilitation plans, and prescribe exercises.
              </p>
            </div>
            <Link
              to="/exercises"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rm-border-strong)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--rm-primary)] hover:bg-[var(--rm-bg-hero)]"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Browse Exercise Library</span>
            </Link>
          </div>

          {connectedPatients.length === 0 ? (
            <div className="mt-5">
              <StatusBanner
                variant="info"
                title="Connect a patient first"
                message="Once a patient accepts your connection request above, you can open their profile to create assessments, rehabilitation plans, and exercise assignments."
              />
            </div>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {connectedPatients.map((patient) => (
                <div
                  key={`clinical-${patient.connectionId}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--rm-ink)]">
                      {patient.fullName}
                    </p>
                    <p className="text-xs text-[var(--rm-ink-secondary)]">
                      {patient.rehabFocus || "General rehabilitation"}
                    </p>
                  </div>
                  <Link
                    to={`/physio/patients/${patient.patientId}#assessments`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--rm-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--rm-primary-hover)]"
                  >
                    <span>Open Workspace</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
