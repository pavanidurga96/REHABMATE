import { Camera, CheckSquare, Stethoscope, Volume2 } from "lucide-react";

const PILLARS = [
  {
    icon: Camera,
    title: "Standard Camera",
    subtitle: "Laptop webcam or mobile device",
  },
  {
    icon: CheckSquare,
    title: "Positioning Check",
    subtitle: "Framing verified before start",
  },
  {
    icon: Volume2,
    title: "Dual Feedback",
    subtitle: "Visual cues & spoken prompts",
  },
  {
    icon: Stethoscope,
    title: "Clinician-Led",
    subtitle: "Physio controls all prescriptions",
  },
];

export function CapabilityStrip() {
  return (
    <section className="py-6">
      <div className="rm-container">
        <div className="grid gap-6 rounded-[1.75rem] border border-[var(--rm-border)] bg-[var(--rm-bg-mint-soft)] px-6 py-7 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[var(--rm-primary)] shadow-xs">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-base font-extrabold tracking-tight text-[var(--rm-ink)]">
                    {item.title}
                  </p>
                  <p className="text-xs font-medium text-[var(--rm-ink-secondary)]">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
