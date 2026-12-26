import { useState } from "react";
import { ArrowRight, CheckCircle2, ChevronDown, Clock } from "lucide-react";
import { BrandMark } from "../common/BrandMark";

const PHASES = [
  { phase: "Phase 1", name: "Website Foundation & Landing Page", status: "Completed" },
  { phase: "Phase 2", name: "Authentication & Role-Based Dashboards", status: "Active" },
  { phase: "Phase 3", name: "Patient Management & Exercise Library", status: "Planned" },
  { phase: "Phase 4", name: "Exercise Assignment & Prescription", status: "Planned" },
  { phase: "Phase 5", name: "Camera Integration & Pose Detection", status: "Planned" },
  { phase: "Phase 6", name: "Movement Analysis, Rep Counting & Feedback", status: "Planned" },
  { phase: "Phase 7", name: "Session History & Progress Monitoring", status: "Planned" },
  { phase: "Phase 8", name: "Integration, Testing & Final Polishing", status: "Planned" },
];

export function RoadmapBanner() {
  const [showRoadmap, setShowRoadmap] = useState(false);

  return (
    <section id="roadmap" className="pb-16 pt-4">
      <div className="rm-container">
        <div className="relative overflow-hidden rounded-[2rem] bg-[var(--rm-primary)] px-7 py-8 text-white shadow-[var(--rm-shadow-float)] md:px-10 md:py-10">
          {/* Subtle curved CSS accent lines echoing Helix footer CTA */}
          <div
            className="pointer-events-none absolute -bottom-24 right-20 h-56 w-56 rounded-full border border-white/15"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 right-8 h-64 w-64 rounded-full border border-white/10"
            aria-hidden="true"
          />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4">
              <BrandMark size={40} inverted />
              <div>
                <p className="text-lg font-bold tracking-tight">
                  Your Recovery,
                  <br />
                  Guided Daily
                </p>
              </div>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-white/85">
              Phase 1 landing foundation and Phase 2 role-based authentication
              are live. Clinical caseload management, prescriptions, and camera
              pose monitoring follow in upcoming phases.
            </p>

            <button
              type="button"
              onClick={() => setShowRoadmap((prev) => !prev)}
              aria-expanded={showRoadmap}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[var(--rm-primary)] hover:bg-[var(--rm-bg-mint-soft)]"
            >
              <span>{showRoadmap ? "Hide Roadmap" : "View Build Roadmap"}</span>
              {showRoadmap ? (
                <ChevronDown className="h-4 w-4 rotate-180 transition-transform" aria-hidden="true" />
              ) : (
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {showRoadmap && (
            <div className="relative mt-8 grid gap-3 border-t border-white/15 pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {PHASES.map((item) => {
                const isActive = item.status === "Active" || item.status === "Completed";
                return (
                  <div
                    key={item.phase}
                    className={`rounded-2xl border p-4 ${
                      isActive
                        ? "border-white/35 bg-white/12"
                        : "border-white/10 bg-white/5"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-white/75">
                        {item.phase}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isActive
                            ? "bg-white text-[var(--rm-primary)]"
                            : "bg-white/10 text-white/80"
                        }`}
                      >
                        {isActive ? (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Clock className="h-3 w-3" aria-hidden="true" />
                        )}
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-semibold leading-snug text-white">
                      {item.name}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
