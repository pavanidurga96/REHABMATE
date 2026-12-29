import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  ShieldAlert,
  Users,
} from "lucide-react";
import { StatusBanner } from "../components/common/StatusBanner";
import { DashboardShell } from "../components/layout/DashboardShell";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/apiClient";

export function ExerciseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const homePath = user?.role === "physiotherapist" ? "/physio" : "/patient";
  const roleLabel =
    user?.role === "physiotherapist"
      ? "Physiotherapist Workspace"
      : "Patient Workspace";

  const navItems = [
    { label: "Dashboard", to: homePath, icon: LayoutDashboard },
    ...(user?.role === "physiotherapist"
      ? [{ label: "Patient Caseload", to: "/physio#caseload", icon: Users }]
      : []),
    { label: "Exercise Library", to: "/exercises", icon: BookOpen },
  ];

  const [exercise, setExercise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadExercise() {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest(`/api/exercises/${id}`, { method: "GET" });
        if (active) setExercise(data.exercise);
      } catch (err) {
        if (active) setError(err.message || "Unable to load exercise details.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadExercise();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <DashboardShell roleLabel={roleLabel} navItems={navItems}>
      <div className="space-y-6">
        <div>
          <Link
            to="/exercises"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--rm-border-strong)] bg-white px-4 py-2 text-xs font-semibold text-[var(--rm-ink)] hover:bg-[var(--rm-bg-hero)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Exercise Library</span>
          </Link>
        </div>

        {/* Mandatory General Reference Notice */}
        <StatusBanner
          variant="info"
          title="General Reference Guide"
          message="These are general exercise reference instructions. Follow the exercise plan prescribed by your physiotherapist."
        />

        {error && <StatusBanner variant="error" message={error} />}

        {loading ? (
          <div className="h-64 animate-pulse rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-8" />
        ) : (
          exercise && (
            <>
              {/* 1. Exercise Information */}
              <section className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)] sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--rm-bg-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--rm-primary)]">
                    {exercise.bodyRegion}
                  </span>
                  <span className="rounded-full bg-[var(--rm-bg-ice-card)] px-3 py-1 text-xs font-semibold text-[var(--rm-ink-secondary)]">
                    {exercise.category}
                  </span>
                  <span className="rounded-full bg-[var(--rm-bg-sand-card)] px-3 py-1 text-xs font-semibold text-[var(--rm-ink-secondary)]">
                    {exercise.difficulty}
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[var(--rm-ink)] sm:text-3xl">
                  {exercise.name}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[var(--rm-ink-secondary)] sm:text-base">
                  {exercise.description}
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
                    <p className="text-xs font-medium text-[var(--rm-ink-muted)]">
                      Equipment Needed
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--rm-ink)]">
                      {exercise.equipment}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
                    <p className="text-xs font-medium text-[var(--rm-ink-muted)]">
                      Typical Reference Repetitions
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--rm-ink)]">
                      {exercise.recommendedRepetitions}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[var(--rm-bg-page)] p-4">
                    <p className="text-xs font-medium text-[var(--rm-ink-muted)]">
                      Typical Duration
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--rm-ink)]">
                      {exercise.recommendedDuration}
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-mint-card)]/60 p-5">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--rm-primary)]">
                    Starting Position
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--rm-ink)]">
                    {exercise.startingPosition}
                  </p>
                </div>

                <div className="mt-6">
                  <h2 className="text-lg font-bold text-[var(--rm-ink)]">
                    Step-by-Step Instructions
                  </h2>
                  <ol className="mt-3 space-y-3">
                    {exercise.instructions.map((step, index) => (
                      <li
                        key={step}
                        className="flex items-start gap-3 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] p-4"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--rm-primary)] text-xs font-bold text-white">
                          {index + 1}
                        </span>
                        <span className="text-sm leading-relaxed text-[var(--rm-ink)]">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                {exercise.commonMistakes?.length > 0 && (
                  <div className="mt-6">
                    <h2 className="text-lg font-bold text-[var(--rm-ink)]">
                      Common Mistakes to Avoid
                    </h2>
                    <ul className="mt-3 space-y-2">
                      {exercise.commonMistakes.map((mistake) => (
                        <li
                          key={mistake}
                          className="flex items-start gap-2.5 text-sm text-[var(--rm-ink-secondary)]"
                        >
                          <AlertTriangle
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rm-status-caution-text)]"
                            aria-hidden="true"
                          />
                          <span>{mistake}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* 2. General Safety & Monitoring Information */}
              <section className="grid gap-6 md:grid-cols-2">
                <div className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]">
                  <div className="flex items-center gap-2.5">
                    <ShieldAlert
                      className="h-5 w-5 text-[var(--rm-primary)]"
                      aria-hidden="true"
                    />
                    <h2 className="text-lg font-bold text-[var(--rm-ink)]">
                      General Safety Precautions
                    </h2>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {(exercise.precautions || []).map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--rm-ink-secondary)]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rm-accent)]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]">
                  <div className="flex items-center gap-2.5">
                    <Camera
                      className="h-5 w-5 text-[var(--rm-primary)]"
                      aria-hidden="true"
                    />
                    <h2 className="text-lg font-bold text-[var(--rm-ink)]">
                      Camera Monitoring Status
                    </h2>
                  </div>
                  <div className="mt-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ${
                        exercise.monitoringSupported
                          ? "bg-[var(--rm-status-ready-bg)] text-[var(--rm-status-ready-text)]"
                          : "bg-[var(--rm-bg-sand-card)] text-[var(--rm-status-caution-text)]"
                      }`}
                    >
                      {exercise.monitoringSupported
                        ? "Supported in Planned CV Prototype (Phases 5–6)"
                        : "Reference Exercise Only (No CV Tracking)"}
                    </span>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
                      {exercise.monitoringNotes ||
                        "Monitoring details will be confirmed when camera tracking is introduced."}
                    </p>
                  </div>
                </div>
              </section>

              {/* 3. Patient-Specific Treatment Plan Notice */}
              <section className="rounded-[var(--rm-radius-card)] border border-[var(--rm-border)] bg-[var(--rm-bg-sand-card)]/60 p-6">
                <div className="flex items-start gap-3">
                  <ClipboardList
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--rm-primary)]"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-base font-bold text-[var(--rm-ink)]">
                      Patient-Specific Treatment Plans
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
                      Personalized exercise prescriptions (assigned sets,
                      repetitions, and schedules tailored to an individual
                      patient) are not enabled yet and will be introduced in
                      Phase 4. Always confirm suitability with your
                      physiotherapist.
                    </p>
                  </div>
                </div>
              </section>
            </>
          )
        )}
      </div>
    </DashboardShell>
  );
}
