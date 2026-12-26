import { useState } from "react";
import {
  ArrowRight,
  Check,
  SlidersHorizontal,
  UserCheck,
  Users,
} from "lucide-react";

const ROLE_DETAILS = {
  patient: {
    badge: "Patient Experience",
    heading: "Simple, reassuring home sessions without technical clutter.",
    summary:
      "Patients never have to guess what to do or lose count mid-set. Each session opens with an explicit camera positioning check before tracking starts.",
    steps: [
      "View today's assigned exercises with plain-language steps and targets.",
      "Verify lighting, distance, and full joint visibility in the pre-session camera check.",
      "Follow live repetition counts and calm visual or spoken reminders while exercising.",
      "Finish and review a clear session summary stored in your exercise history.",
    ],
    previewTitle: "Patient Daily Plan",
    previewTag: "Simple & Accessible",
    previewItems: [
      { label: "Seated Knee Extension", meta: "3 sets × 10 reps · Side view" },
      { label: "Shoulder Abduction Raise", meta: "2 sets × 8 reps · Front view" },
    ],
    previewFooter: "Pre-session camera check runs before counting begins.",
  },
  physio: {
    badge: "Physiotherapist Control",
    heading: "Structured caseload oversight while keeping clinicians in control.",
    summary:
      "Physiotherapists manage patient profiles, assign exercises from a curated library, set targets, and review completed session logs over time.",
    steps: [
      "Add and organize patient profiles with individualized rehabilitation goals.",
      "Browse supported exercises and assign custom sets, reps, and hold targets.",
      "Review completed home session summaries, consistency, and logged deviations.",
      "Update exercise prescriptions whenever clinical judgement calls for progression.",
    ],
    previewTitle: "Physiotherapist Caseload",
    previewTag: "Clinician Workspace",
    previewItems: [
      { label: "Patient Profile · R. Patel", meta: "4 sessions logged this week" },
      { label: "Prescription · Knee Mobility", meta: "3 sets × 10 reps · Active" },
    ],
    previewFooter: "Physiotherapist retains full control of prescriptions.",
  },
};

export function WorkflowSplitSection() {
  const [activeRole, setActiveRole] = useState("patient");
  const current = ROLE_DETAILS[activeRole];

  return (
    <section id="workflows" className="py-16 md:py-24">
      <div className="rm-container grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left Visual Interface Composition (Zero Photos) */}
        <div className="relative lg:col-span-6">
          <div className="relative rounded-[2rem] border border-[var(--rm-border)] bg-[var(--rm-bg-mint-soft)] p-6 sm:p-8">
            <div className="rounded-3xl border border-[var(--rm-border)] bg-white p-6 shadow-[var(--rm-shadow-soft)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rm-border)] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--rm-bg-mint-soft)] text-[var(--rm-primary)]">
                    {activeRole === "patient" ? (
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Users className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <p className="text-xs font-medium text-[var(--rm-ink-muted)]">
                      Workspace Concept
                    </p>
                    <h3 className="text-base font-bold text-[var(--rm-ink)]">
                      {current.previewTitle}
                    </h3>
                  </div>
                </div>
                <span className="rounded-full bg-[var(--rm-bg-mint-card)] px-3 py-1 text-xs font-semibold text-[var(--rm-primary)]">
                  {current.previewTag}
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {current.previewItems.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] px-4 py-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--rm-ink)]">
                        {row.label}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--rm-ink-secondary)]">
                        {row.meta}
                      </p>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[var(--rm-primary)] shadow-xs">
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-2.5 rounded-2xl bg-[var(--rm-bg-sand-card)] px-4 py-3 text-xs font-medium text-[var(--rm-ink-secondary)]">
                <SlidersHorizontal
                  className="h-4 w-4 shrink-0 text-[var(--rm-primary)]"
                  aria-hidden="true"
                />
                <span>{current.previewFooter}</span>
              </div>
            </div>

            {/* Floating Left Tag matching Helix style */}
            <div className="mt-5 inline-flex items-center gap-2.5 rounded-2xl border border-[var(--rm-border)] bg-white px-4 py-2.5 shadow-xs sm:mt-0 sm:absolute sm:-bottom-5 sm:left-6">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--rm-accent)]" />
              <span className="text-xs font-semibold text-[var(--rm-ink)]">
                Designed for Two Distinct Roles
              </span>
            </div>
          </div>
        </div>

        {/* Right Text + Interactive Role Switcher */}
        <div className="lg:col-span-6">
          <div className="inline-flex rounded-full border border-[var(--rm-border)] bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveRole("patient")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                activeRole === "patient"
                  ? "bg-[var(--rm-primary)] text-white"
                  : "text-[var(--rm-ink-secondary)] hover:text-[var(--rm-ink)]"
              }`}
            >
              For Patients
            </button>
            <button
              type="button"
              onClick={() => setActiveRole("physio")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                activeRole === "physio"
                  ? "bg-[var(--rm-primary)] text-white"
                  : "text-[var(--rm-ink-secondary)] hover:text-[var(--rm-ink)]"
              }`}
            >
              For Physiotherapists
            </button>
          </div>

          <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-0.02em] text-[var(--rm-ink)] sm:text-4xl">
            Structured Care for a{" "}
            <span className="text-[var(--rm-accent)]">Clearer Recovery</span>
          </h2>

          <p className="mt-3 text-base font-semibold text-[var(--rm-ink)]">
            {current.heading}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--rm-ink-secondary)] sm:text-base">
            {current.summary}
          </p>

          <ul className="mt-6 space-y-3" aria-label={`${current.badge} steps`}>
            {current.steps.map((step) => (
              <li key={step} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--rm-bg-mint-soft)] text-[var(--rm-primary)]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
                  {step}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
