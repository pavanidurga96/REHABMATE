import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Camera,
  CheckCircle2,
  LogIn,
  Volume2,
} from "lucide-react";
import { getHomePathForUser, useAuth } from "../../context/AuthContext";

export function HeroSection() {
  const { user } = useAuth();
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[var(--rm-bg-hero)] pb-16 pt-10 md:pb-24 md:pt-14"
    >
      {/* Subtle organic CSS background shapes (no image assets) */}
      <div
        className="pointer-events-none absolute -right-24 top-8 h-[420px] w-[420px] rounded-[46%_54%_62%_38%/45%_55%_45%_55%] bg-[var(--rm-bg-mint-soft)] opacity-80"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-24 top-28 h-[320px] w-[320px] rounded-full border border-[var(--rm-accent-soft)]/70"
        aria-hidden="true"
      />

      <div className="rm-container relative grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left Copy Column */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--rm-border)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--rm-ink-secondary)] shadow-xs">
            <Activity className="h-3.5 w-3.5 text-[var(--rm-accent)]" aria-hidden="true" />
            <span>Physiotherapist-Guided Home Rehabilitation</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--rm-ink)] sm:text-5xl lg:text-[3.5rem]">
            Guided Recovery for a{" "}
            <span className="text-[var(--rm-accent)]">Stronger</span>{" "}
            Tomorrow
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--rm-ink-secondary)] sm:text-lg">
            REHABMATE connects patients and physiotherapists for structured home
            exercises using an ordinary webcam or mobile camera—with framing
            checks before you start, rep counting, and calm visual and voice
            feedback.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            {user ? (
              <Link
                to={getHomePathForUser(user)}
                className="inline-flex items-center gap-2.5 rounded-full bg-[var(--rm-primary)] px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--rm-primary-hover)]"
              >
                <span>Open My Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[var(--rm-primary)] px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--rm-primary-hover)]"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center gap-3 rounded-full px-2 py-1.5 text-sm font-semibold text-[var(--rm-ink)] hover:text-[var(--rm-primary)]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rm-border-strong)] bg-white text-[var(--rm-primary)] shadow-xs">
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>Sign In</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Right Architectural Interface Preview (No Photos / Stock Imagery) */}
        <div className="relative lg:col-span-6">
          <div className="relative mx-auto max-w-lg rounded-[2rem] bg-gradient-to-br from-[#e2efe6] via-[#edf5ef] to-[#f8fbf8] p-5 sm:p-7">
            {/* Top-right floating role pill */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--rm-status-ready-text)] shadow-xs">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Step 1: Camera Framing &amp; Lighting Ready</span>
              </div>
              <div className="rounded-2xl border border-[var(--rm-border)] bg-white px-3.5 py-2 text-right shadow-xs">
                <p className="text-[11px] font-medium text-[var(--rm-ink-muted)]">
                  UI Concept Preview
                </p>
                <p className="text-xs font-bold text-[var(--rm-ink)]">
                  Patient Session View
                </p>
              </div>
            </div>

            {/* Pure CSS + SVG Pose & Angle Schematic Card */}
            <div className="rounded-3xl border border-[var(--rm-border)] bg-white p-5 shadow-[var(--rm-shadow-soft)]">
              <div className="flex items-center justify-between border-b border-[var(--rm-border)] pb-3.5">
                <div>
                  <p className="text-xs font-medium text-[var(--rm-ink-muted)]">
                    Prescribed Exercise
                  </p>
                  <p className="text-base font-bold text-[var(--rm-ink)]">
                    Seated Knee Extension
                  </p>
                </div>
                <span className="rounded-full bg-[var(--rm-bg-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--rm-primary)]">
                  Set 1 of 3
                </span>
              </div>

              {/* Clean Geometric Joint-Landmark Schematic */}
              <div className="mt-4 grid items-center gap-4 sm:grid-cols-12">
                <div className="relative flex h-44 items-center justify-center rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-hero)] sm:col-span-7">
                  <svg
                    viewBox="0 0 200 140"
                    className="h-36 w-full max-w-[200px]"
                    role="img"
                    aria-label="Geometric diagram illustrating hip, knee, and ankle joint tracking"
                  >
                    {/* Subtle reference grid */}
                    <line x1="20" y1="118" x2="180" y2="118" stroke="#D5E2D9" strokeWidth="1.5" strokeDasharray="4 4" />
                    {/* Chair silhouette line */}
                    <path d="M48 54 L48 92 L88 92 L88 118" stroke="#B7C9BE" strokeWidth="3" strokeLinecap="round" fill="none" />
                    {/* Torso & Thigh & Extended Shin */}
                    <line x1="66" y1="32" x2="68" y2="80" stroke="#124030" strokeWidth="4.5" strokeLinecap="round" />
                    <line x1="68" y1="80" x2="114" y2="80" stroke="#124030" strokeWidth="4.5" strokeLinecap="round" />
                    <line x1="114" y1="80" x2="156" y2="92" stroke="#1D6B4F" strokeWidth="4.5" strokeLinecap="round" />
                    {/* Angle arc near knee */}
                    <path d="M98 80 A16 16 0 0 1 129 84" stroke="#277d5c" strokeWidth="2" strokeDasharray="3 3" fill="none" />
                    {/* Landmark joints */}
                    <circle cx="66" cy="26" r="6" fill="#124030" />
                    <circle cx="68" cy="80" r="5" fill="#1D6B4F" stroke="#ffffff" strokeWidth="2" />
                    <circle cx="114" cy="80" r="5.5" fill="#1D6B4F" stroke="#ffffff" strokeWidth="2" />
                    <circle cx="156" cy="92" r="5" fill="#124030" stroke="#ffffff" strokeWidth="2" />
                  </svg>
                  <span className="absolute bottom-2.5 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--rm-primary)]">
                    Key landmarks visible
                  </span>
                </div>

                {/* Live Rep & Angle Readout Concept */}
                <div className="flex flex-col justify-between gap-3 sm:col-span-5">
                  <div className="rounded-2xl bg-[var(--rm-bg-mint-card)] p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rm-ink-muted)]">
                      Repetitions
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-[var(--rm-primary)]">
                      6 <span className="text-sm font-semibold text-[var(--rm-ink-secondary)]">/ 10</span>
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[var(--rm-bg-sand-card)] p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rm-ink-muted)]">
                      Knee Angle
                    </p>
                    <p className="mt-1 text-lg font-bold text-[var(--rm-ink)]">
                      165° <span className="text-xs font-medium text-[var(--rm-ink-secondary)]">extension</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Voice & Visual Cue Strip */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[var(--rm-border)] bg-[var(--rm-bg-page)] px-4 py-2.5">
                <div className="flex items-center gap-2.5">
                  <Volume2 className="h-4 w-4 shrink-0 text-[var(--rm-accent)]" aria-hidden="true" />
                  <p className="text-xs font-medium text-[var(--rm-ink-secondary)]">
                    Voice cue: &ldquo;Hold steady for 2 seconds, then lower slowly.&rdquo;
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom floating row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2.5 rounded-2xl border border-[var(--rm-border)] bg-white px-4 py-2.5 shadow-[var(--rm-shadow-soft)]">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--rm-bg-mint-soft)] text-[var(--rm-primary)]">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[var(--rm-ink)]">Standard Webcam</p>
                  <p className="text-[11px] text-[var(--rm-ink-muted)]">No extra sensors needed</p>
                </div>
              </div>

              <p className="font-script pr-2 text-2xl font-semibold text-[var(--rm-accent)]">
                Your Recovery, Guided Daily
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
