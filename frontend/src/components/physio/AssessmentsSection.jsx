import { useState } from "react";
import { ClipboardList, Edit3, Plus, Save, X } from "lucide-react";
import { apiRequest } from "../../services/apiClient";
import { EmptyStateCard } from "../common/EmptyStateCard";
import { StatusBanner } from "../common/StatusBanner";

export function AssessmentsSection({ patientId, assessments, onChanged }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [assessmentType, setAssessmentType] = useState("initial");
  const [assessmentDate, setAssessmentDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [patientReportedConcerns, setPatientReportedConcerns] = useState("");
  const [functionalObservations, setFunctionalObservations] = useState("");
  const [mobilityObservations, setMobilityObservations] = useState("");
  const [assessmentNotes, setAssessmentNotes] = useState("");

  function resetForm() {
    setAssessmentType("initial");
    setAssessmentDate(new Date().toISOString().slice(0, 10));
    setPatientReportedConcerns("");
    setFunctionalObservations("");
    setMobilityObservations("");
    setAssessmentNotes("");
    setEditingId("");
    setShowForm(false);
  }

  function startEdit(item) {
    setEditingId(item.id);
    setAssessmentType(item.assessmentType || "initial");
    setAssessmentDate(
      item.assessmentDate
        ? new Date(item.assessmentDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10)
    );
    setPatientReportedConcerns(item.patientReportedConcerns || "");
    setFunctionalObservations(item.functionalObservations || "");
    setMobilityObservations(item.mobilityObservations || "");
    setAssessmentNotes(item.assessmentNotes || "");
    setFeedback(null);
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);

    if (!patientReportedConcerns.trim()) {
      setFeedback({
        variant: "error",
        message: "Patient-reported concerns are required.",
      });
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        const res = await apiRequest(`/api/assessments/${editingId}`, {
          method: "PATCH",
          body: {
            assessmentType,
            assessmentDate,
            patientReportedConcerns: patientReportedConcerns.trim(),
            functionalObservations: functionalObservations.trim(),
            mobilityObservations: mobilityObservations.trim(),
            assessmentNotes: assessmentNotes.trim(),
          },
        });
        setFeedback({
          variant: "success",
          message: res.message || "Assessment updated.",
        });
      } else {
        const res = await apiRequest("/api/assessments", {
          method: "POST",
          body: {
            patientId,
            assessmentType,
            assessmentDate,
            patientReportedConcerns: patientReportedConcerns.trim(),
            functionalObservations: functionalObservations.trim(),
            mobilityObservations: mobilityObservations.trim(),
            assessmentNotes: assessmentNotes.trim(),
          },
        });
        setFeedback({
          variant: "success",
          message: res.message || "Assessment created.",
        });
      }
      resetForm();
      await onChanged();
    } catch (err) {
      setFeedback({
        variant: "error",
        message: err.message || "Unable to save assessment.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="assessments"
      className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rm-border)] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--rm-ink)]">
            Patient Assessments
          </h2>
          <p className="text-xs text-[var(--rm-ink-secondary)]">
            Record initial and follow-up observations. Previous revisions are preserved.
          </p>
        </div>
        {!showForm ? (
          <button
            type="button"
            onClick={() => {
              resetForm();
              setFeedback(null);
              setShowForm(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rm-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--rm-primary-hover)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Assessment</span>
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
                Assessment Type
              </label>
              <select
                value={assessmentType}
                onChange={(e) => setAssessmentType(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              >
                <option value="initial">Initial</option>
                <option value="follow-up">Follow-up</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Assessment Date
              </label>
              <input
                type="date"
                value={assessmentDate}
                onChange={(e) => setAssessmentDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
              Patient-Reported Concerns *
            </label>
            <textarea
              rows={2}
              value={patientReportedConcerns}
              onChange={(e) => setPatientReportedConcerns(e.target.value)}
              placeholder="Summarize concerns reported by the patient..."
              className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Functional Observations
              </label>
              <textarea
                rows={2}
                value={functionalObservations}
                onChange={(e) => setFunctionalObservations(e.target.value)}
                placeholder="Observed everyday movement tasks..."
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
                Mobility Observations
              </label>
              <textarea
                rows={2}
                value={mobilityObservations}
                onChange={(e) => setMobilityObservations(e.target.value)}
                placeholder="Observed range or ease of motion..."
                className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--rm-ink-secondary)]">
              Assessment Notes
            </label>
            <textarea
              rows={2}
              value={assessmentNotes}
              onChange={(e) => setAssessmentNotes(e.target.value)}
              placeholder="Additional clinician notes..."
              className="mt-1.5 w-full rounded-xl border border-[var(--rm-border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--rm-ink)] focus:border-[var(--rm-primary)] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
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
                  ? "Save Revision"
                  : "Create Assessment"}
              </span>
            </button>
          </div>
        </form>
      )}

      <div className="mt-5">
        {assessments.length === 0 ? (
          <EmptyStateCard
            icon={ClipboardList}
            title="No assessments recorded yet"
            description="Create an initial assessment to establish a baseline before linking a rehabilitation plan."
          />
        ) : (
          <div className="space-y-3">
            {assessments.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--rm-bg-mint-soft)] px-3 py-0.5 text-xs font-semibold capitalize text-[var(--rm-primary)]">
                      {item.assessmentType}
                    </span>
                    <span className="text-xs font-semibold text-[var(--rm-ink-secondary)]">
                      {new Date(item.assessmentDate).toLocaleDateString()}
                    </span>
                    {item.revisionHistory?.length > 0 && (
                      <span className="rounded-full bg-[var(--rm-bg-sand-card)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--rm-ink-secondary)]">
                        {item.revisionHistory.length} revision
                        {item.revisionHistory.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--rm-border-strong)] bg-white px-3 py-1 text-xs font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-hero)]"
                  >
                    <Edit3 className="h-3 w-3" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                </div>

                <p className="mt-3 text-sm font-semibold text-[var(--rm-ink)]">
                  {item.patientReportedConcerns}
                </p>

                <div className="mt-2 grid gap-2 text-xs text-[var(--rm-ink-secondary)] sm:grid-cols-2">
                  {item.functionalObservations && (
                    <p>
                      <strong className="text-[var(--rm-ink)]">Functional:</strong>{" "}
                      {item.functionalObservations}
                    </p>
                  )}
                  {item.mobilityObservations && (
                    <p>
                      <strong className="text-[var(--rm-ink)]">Mobility:</strong>{" "}
                      {item.mobilityObservations}
                    </p>
                  )}
                </div>

                {item.assessmentNotes && (
                  <p className="mt-2 border-t border-[var(--rm-border)] pt-2 text-xs text-[var(--rm-ink-secondary)]">
                    <strong className="text-[var(--rm-ink)]">Notes:</strong>{" "}
                    {item.assessmentNotes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
