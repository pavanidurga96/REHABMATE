import { useState } from "react";
import { Edit3, FileText, Plus, Save, X } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import { EmptyStateCard } from "../common/EmptyStateCard";
import { StatusBanner } from "../common/StatusBanner";

const STATUS_BADGES = {
  draft: "bg-[var(--rm-bg-page)] text-[var(--rm-ink-secondary)]",
  active: "bg-[var(--rm-status-ready-bg)] text-[var(--rm-status-ready-text)]",
  paused: "bg-[var(--rm-status-caution-bg)] text-[var(--rm-status-caution-text)]",
  completed: "bg-[var(--rm-bg-ice-card)] text-[var(--rm-primary)]",
};

const NEXT_STATUSES = {
  draft: ["active", "paused", "completed"],
  active: ["paused", "completed"],
  paused: ["active", "completed"],
  completed: [],
};

export function PlansSection({ patientId, assessments, plans, onChanged }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyPlanId, setBusyPlanId] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [assessmentId, setAssessmentId] = useState("");
  const [planName, setPlanName] = useState("");
  const [goalsText, setGoalsText] = useState("");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("draft");
  const [notes, setNotes] = useState("");

  function resetForm() {
    setAssessmentId(assessments[0]?.id || "");
    setPlanName("");
    setGoalsText("");
    setStartDate(new Date().toISOString().slice(0, 10));
    setEndDate("");
    setStatus("draft");
    setNotes("");
    setEditingId("");
    setShowForm(false);
  }

  function startEdit(plan) {
    setEditingId(plan.id);
    setAssessmentId(plan.assessmentId || "");
    setPlanName(plan.planName || "");
    setGoalsText((plan.goals || []).join("\n"));
    setStartDate(
      plan.startDate
        ? new Date(plan.startDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10)
    );
    setEndDate(
      plan.endDate ? new Date(plan.endDate).toISOString().slice(0, 10) : ""
    );
    setNotes(plan.notes || "");
    setFeedback(null);
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);

    const goals = goalsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (!assessmentId) {
      setFeedback({
        variant: "error",
        message: "Select an assessment to link this rehabilitation plan.",
      });
      return;
    }
    if (planName.trim().length < 2 || goals.length === 0) {
      setFeedback({
        variant: "error",
        message: "Provide a plan name and at least one goal (one per line).",
      });
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        const res = await apiRequest(`/api/plans/${editingId}`, {
          method: "PATCH",
          body: {
            assessmentId,
            planName: planName.trim(),
            goals,
            startDate,
            endDate: endDate || null,
            notes: notes.trim(),
          },
        });
        setFeedback({
          variant: "success",
          message: res.message || "Rehabilitation plan updated.",
        });
      } else {
        const res = await apiRequest("/api/plans", {
          method: "POST",
          body: {
            patientId,
            assessmentId,
            planName: planName.trim(),
            goals,
            startDate,
            endDate: endDate || null,
            status,
            notes: notes.trim(),
          },
        });
        setFeedback({
          variant: "success",
          message: res.message || "Rehabilitation plan created.",
        });
      }
      resetForm();
      await onChanged();
    } catch (err) {
      setFeedback({
        variant: "error",
        message: err.message || "Unable to save rehabilitation plan.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(planId, nextStatus) {
    setBusyPlanId(planId);
    setFeedback(null);
    try {
      const res = await apiRequest(`/api/plans/${planId}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      setFeedback({
        variant: "success",
        message: res.message || `Plan status changed to ${nextStatus}.`,
      });
      await onChanged();
    } catch (err) {
      setFeedback({
        variant: "error",
        message: err.message || "Unable to update plan status.",
      });
    } finally {
      setBusyPlanId("");
    }
  }

  return (
    <section
      id="plans"
      className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rm-border)] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--rm-ink)]">
            Rehabilitation Plans
          </h2>
          <p className="text-xs text-[var(--rm-ink-secondary)]">
            Link structured recovery plans to an existing patient assessment.
          </p>
        </div>

        {!showForm ? (
          <button
            type="button"
            disabled={assessments.length === 0}
            onClick={() => {
              setEditingId("");
              setAssessmentId(assessments[0]?.id || "");
              setPlanName("");
              setGoalsText("");
              setStartDate(new Date().toISOString().slice(0, 10));
              setEndDate("");
              setStatus("draft");
              setNotes("");
              setFeedback(null);
              setShowForm(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rm-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--rm-primary-hover)] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Plan</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rm-border-strong)] bg-white px-4 py-2 text-xs font-semibold text-[var(--rm-ink)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cancel</span>
          </button>
        )}
      </div>

      {assessments.length === 0 && !showForm && (
        <div className="mt-4">
          <StatusBanner
            variant="info"
            message="Create at least one patient assessment above before creating a rehabilitation plan."
          />
        </div>
      )}

      {feedback && (
        <div className="mt-4">
          <StatusBanner variant={feedback.variant} message={feedback.message} />
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4 sm:p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Plan Name *
              </label>
              <input
                type="text"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="e.g. Right Knee Mobility Phase 1"
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Linked Assessment *
              </label>
              <select
                value={assessmentId}
                onChange={(e) => setAssessmentId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              >
                <option value="">Select assessment...</option>
                {assessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.assessmentType} —{" "}
                    {new Date(a.assessmentDate).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Start Date *
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                End Date (Optional)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
            {!editingId && (
              <div>
                <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                  Initial Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
              Goals (one per line) *
            </label>
            <textarea
              rows={3}
              value={goalsText}
              onChange={(e) => setGoalsText(e.target.value)}
              placeholder={"Improve comfortable knee extension\nMaintain steady walking posture"}
              className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional clinician guidance for this plan..."
              className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--rm-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--rm-primary-hover)] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {submitting
                  ? "Saving..."
                  : editingId
                  ? "Save New Version"
                  : "Create Plan"}
              </span>
            </button>
          </div>
        </form>
      )}

      <div className="mt-5">
        {plans.length === 0 ? (
          <EmptyStateCard
            icon={FileText}
            title="No rehabilitation plans yet"
            description="Create a rehabilitation plan linked to an assessment to begin assigning exercises."
          />
        ) : (
          <div className="space-y-3">
            {plans.map((plan) => {
              const allowedNext = NEXT_STATUSES[plan.status] || [];
              const isBusy = busyPlanId === plan.id;
              return (
                <div
                  key={plan.id}
                  className="rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${
                            STATUS_BADGES[plan.status] || STATUS_BADGES.draft
                          }`}
                        >
                          {plan.status}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[var(--rm-ink-muted)]">
                          v{plan.version}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-[var(--rm-ink)]">
                        {plan.planName}
                      </h3>
                      <p className="text-xs text-[var(--rm-ink-secondary)]">
                        {new Date(plan.startDate).toLocaleDateString()}
                        {plan.endDate
                          ? ` – ${new Date(plan.endDate).toLocaleDateString()}`
                          : " – Ongoing"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(plan)}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--rm-border-strong)] bg-white px-3 py-1 text-xs font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-hero)]"
                      >
                        <Edit3 className="h-3 w-3" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      {allowedNext.map((nextStatus) => (
                        <button
                          key={nextStatus}
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleStatusChange(plan.id, nextStatus)}
                          className="rounded-full border border-[var(--rm-border)] bg-[var(--rm-bg-mint-soft)] px-3 py-1 text-xs font-semibold capitalize text-[var(--rm-primary)] hover:bg-[var(--rm-primary)] hover:text-white disabled:opacity-50"
                        >
                          Mark {nextStatus}
                        </button>
                      ))}
                    </div>
                  </div>

                  <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-[var(--rm-ink-secondary)]">
                    {(plan.goals || []).map((goal) => (
                      <li key={goal}>{goal}</li>
                    ))}
                  </ul>

                  {plan.notes && (
                    <p className="mt-2 border-t border-[var(--rm-border)] pt-2 text-xs text-[var(--rm-ink-secondary)]">
                      <strong className="text-[var(--rm-ink)]">Notes:</strong>{" "}
                      {plan.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
