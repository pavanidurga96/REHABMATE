import { useEffect, useState } from "react";
import { ClipboardPlus, Edit3, Plus, Save, X } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import { EmptyStateCard } from "../common/EmptyStateCard";
import { StatusBanner } from "../common/StatusBanner";

const STATUS_BADGES = {
  active: "bg-[var(--rm-status-ready-bg)] text-[var(--rm-status-ready-text)]",
  paused: "bg-[var(--rm-status-caution-bg)] text-[var(--rm-status-caution-text)]",
  completed: "bg-[var(--rm-bg-ice-card)] text-[var(--rm-primary)]",
};

export function AssignmentsSection({
  patientId,
  plans,
  assignments,
  onChanged,
}) {
  const assignablePlans = plans.filter((p) =>
    ["draft", "active"].includes(p.status)
  );

  const [exercises, setExercises] = useState([]);
  const [loadingExercises, setLoadingExercises] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [planId, setPlanId] = useState("");
  const [exerciseId, setExerciseId] = useState("");
  const [sets, setSets] = useState("3");
  const [repetitions, setRepetitions] = useState("10 reps");
  const [duration, setDuration] = useState("");
  const [schedule, setSchedule] = useState("Daily");
  const [personalizedInstructions, setPersonalizedInstructions] = useState("");
  const [precautionsText, setPrecautionsText] = useState("");

  useEffect(() => {
    let active = true;
    async function loadExerciseCatalog() {
      setLoadingExercises(true);
      try {
        const data = await apiRequest("/api/exercises?limit=50", {
          method: "GET",
        });
        if (active) setExercises(data.exercises || []);
      } catch {
        // Handled cleanly when form opens
      } finally {
        if (active) setLoadingExercises(false);
      }
    }
    loadExerciseCatalog();
    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setPlanId(assignablePlans[0]?.id || "");
    setExerciseId(exercises[0]?.id || "");
    setSets("3");
    setRepetitions("10 reps");
    setDuration("");
    setSchedule("Daily");
    setPersonalizedInstructions("");
    setPrecautionsText("");
    setEditingId("");
    setShowForm(false);
  }

  function startEdit(item) {
    setEditingId(item.id);
    setPlanId(item.planId?.id || item.planId || "");
    setExerciseId(item.exerciseId || "");
    setSets(String(item.sets ?? 3));
    setRepetitions(item.repetitions || "");
    setDuration(item.duration || "");
    setSchedule(item.schedule || "");
    setPersonalizedInstructions(item.personalizedInstructions || "");
    setPrecautionsText((item.precautions || []).join("\n"));
    setFeedback(null);
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);

    const parsedSets = Number(sets);
    const precautions = precautionsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (!editingId && (!planId || !exerciseId)) {
      setFeedback({
        variant: "error",
        message: "Select both a rehabilitation plan and an exercise.",
      });
      return;
    }
    if (!Number.isInteger(parsedSets) || parsedSets < 1 || parsedSets > 20) {
      setFeedback({
        variant: "error",
        message: "Sets must be a whole number between 1 and 20.",
      });
      return;
    }
    if (!repetitions.trim() || !schedule.trim()) {
      setFeedback({
        variant: "error",
        message: "Repetitions and schedule are required.",
      });
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        const res = await apiRequest(`/api/assignments/${editingId}`, {
          method: "PATCH",
          body: {
            sets: parsedSets,
            repetitions: repetitions.trim(),
            duration: duration.trim(),
            schedule: schedule.trim(),
            personalizedInstructions: personalizedInstructions.trim(),
            precautions,
          },
        });
        setFeedback({
          variant: "success",
          message: res.message || "Prescription updated.",
        });
      } else {
        const res = await apiRequest("/api/assignments", {
          method: "POST",
          body: {
            planId,
            patientId,
            exerciseId,
            sets: parsedSets,
            repetitions: repetitions.trim(),
            duration: duration.trim(),
            schedule: schedule.trim(),
            personalizedInstructions: personalizedInstructions.trim(),
            precautions,
          },
        });
        setFeedback({
          variant: "success",
          message: res.message || "Exercise assigned.",
        });
      }
      resetForm();
      await onChanged();
    } catch (err) {
      setFeedback({
        variant: "error",
        message: err.message || "Unable to save exercise assignment.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(assignmentId, nextStatus) {
    setBusyId(assignmentId);
    setFeedback(null);
    try {
      const res = await apiRequest(`/api/assignments/${assignmentId}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      setFeedback({
        variant: "success",
        message: res.message || `Assignment marked ${nextStatus}.`,
      });
      await onChanged();
    } catch (err) {
      setFeedback({
        variant: "error",
        message: err.message || "Unable to update assignment status.",
      });
    } finally {
      setBusyId("");
    }
  }

  return (
    <section
      id="assignments"
      className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rm-border)] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--rm-ink)]">
            Exercise Prescriptions
          </h2>
          <p className="text-xs text-[var(--rm-ink-secondary)]">
            Assign exercises from the Exercise Library to an active or draft plan.
          </p>
        </div>

        {!showForm ? (
          <button
            type="button"
            disabled={assignablePlans.length === 0 || exercises.length === 0}
            onClick={() => {
              setEditingId("");
              setPlanId(assignablePlans[0]?.id || "");
              setExerciseId(exercises[0]?.id || "");
              setSets("3");
              setRepetitions("10 reps");
              setDuration("");
              setSchedule("Daily");
              setPersonalizedInstructions("");
              setPrecautionsText("");
              setFeedback(null);
              setShowForm(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rm-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--rm-primary-hover)] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Assign Exercise</span>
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

      {assignablePlans.length === 0 && !showForm && (
        <div className="mt-4">
          <StatusBanner
            variant="info"
            message="Create or activate a draft/active rehabilitation plan above before assigning exercises."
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
          {!editingId && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                  Rehabilitation Plan *
                </label>
                <select
                  value={planId}
                  onChange={(e) => setPlanId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
                >
                  <option value="">Select plan...</option>
                  {assignablePlans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.planName} ({p.status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                  Exercise *
                </label>
                <select
                  value={exerciseId}
                  onChange={(e) => setExerciseId(e.target.value)}
                  disabled={loadingExercises}
                  className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
                >
                  <option value="">Select exercise...</option>
                  {exercises.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name} ({ex.bodyRegion})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Sets *
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={sets}
                onChange={(e) => setSets(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Repetitions *
              </label>
              <input
                type="text"
                value={repetitions}
                onChange={(e) => setRepetitions(e.target.value)}
                placeholder="e.g. 10 reps"
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Duration
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 3s hold"
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Schedule *
              </label>
              <input
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="e.g. Daily, morning"
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Personalized Instructions
              </label>
              <textarea
                rows={2}
                value={personalizedInstructions}
                onChange={(e) => setPersonalizedInstructions(e.target.value)}
                placeholder="Patient-specific form cues or pacing..."
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Precautions (one per line)
              </label>
              <textarea
                rows={2}
                value={precautionsText}
                onChange={(e) => setPrecautionsText(e.target.value)}
                placeholder="Stop if sharp pain occurs"
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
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
                  ? "Update Prescription"
                  : "Save Assignment"}
              </span>
            </button>
          </div>
        </form>
      )}

      <div className="mt-5">
        {assignments.length === 0 ? (
          <EmptyStateCard
            icon={ClipboardPlus}
            title="No exercises assigned yet"
            description="Assign exercises from the Exercise Library to begin this patient's personalized home plan."
          />
        ) : (
          <div className="space-y-3">
            {assignments.map((item) => {
              const isBusy = busyId === item.id;
              const isCompleted = item.status === "completed";
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${
                            STATUS_BADGES[item.status] || STATUS_BADGES.active
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[var(--rm-ink-muted)]">
                          v{item.version}
                        </span>
                        {item.exerciseSnapshot?.bodyRegion && (
                          <span className="text-[11px] font-semibold text-[var(--rm-ink-muted)]">
                            {item.exerciseSnapshot.bodyRegion}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 text-base font-bold text-[var(--rm-ink)]">
                        {item.exerciseSnapshot?.name || "Exercise"}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--rm-ink-secondary)]">
                        {item.sets} sets × {item.repetitions}
                        {item.duration ? ` · ${item.duration}` : ""} ·{" "}
                        {item.schedule}
                      </p>
                      {item.planId?.planName && (
                        <p className="mt-1 text-[11px] text-[var(--rm-ink-muted)]">
                          Plan: {item.planId.planName}
                        </p>
                      )}
                    </div>

                    {!isCompleted && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--rm-border-strong)] bg-white px-3 py-1 text-xs font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-hero)]"
                        >
                          <Edit3 className="h-3 w-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        {item.status === "active" ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleStatusChange(item.id, "paused")}
                            className="rounded-full border border-amber-200 bg-[var(--rm-status-caution-bg)] px-3 py-1 text-xs font-semibold text-[var(--rm-status-caution-text)] disabled:opacity-50"
                          >
                            Pause
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleStatusChange(item.id, "active")}
                            className="rounded-full border border-[#cde4d4] bg-[var(--rm-status-ready-bg)] px-3 py-1 text-xs font-semibold text-[var(--rm-status-ready-text)] disabled:opacity-50"
                          >
                            Resume
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleStatusChange(item.id, "completed")}
                          className="rounded-full bg-[var(--rm-primary)] px-3 py-1 text-xs font-semibold text-white hover:bg-[var(--rm-primary-hover)] disabled:opacity-50"
                        >
                          Complete
                        </button>
                      </div>
                    )}
                  </div>

                  {item.personalizedInstructions && (
                    <p className="mt-2.5 border-t border-[var(--rm-border)] pt-2.5 text-xs text-[var(--rm-ink-secondary)]">
                      <strong className="text-[var(--rm-ink)]">
                        Instructions:
                      </strong>{" "}
                      {item.personalizedInstructions}
                    </p>
                  )}

                  {item.precautions?.length > 0 && (
                    <p className="mt-1.5 text-xs text-[var(--rm-ink-secondary)]">
                      <strong className="text-[var(--rm-ink)]">
                        Precautions:
                      </strong>{" "}
                      {item.precautions.join(" · ")}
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
