import {
  ArrowRight,
  Camera,
  ClipboardList,
  LineChart,
  Volume2,
} from "lucide-react";

const MODULES = [
  {
    title: "Guided Exercise Plans",
    description:
      "Clear written steps, rep and set targets, and joint-angle diagrams assigned directly by your physiotherapist.",
    bgClass: "bg-[var(--rm-bg-mint-card)]",
    icon: ClipboardList,
    href: "#workflows",
  },
  {
    title: "Pre-Session Camera Check",
    description:
      "Checks camera permission, lighting, distance, and body visibility before any repetition tracking begins.",
    bgClass: "bg-[var(--rm-bg-ice-card)]",
    icon: Camera,
    href: "#workflows",
  },
  {
    title: "Visual & Voice Guidance",
    description:
      "Live repetition counting paired with calm visual cues and spoken reminders for supported movement deviations.",
    bgClass: "bg-[var(--rm-bg-sage-card)]",
    icon: Volume2,
    href: "#scope",
  },
  {
    title: "Physiotherapist Review",
    description:
      "Session summaries and consistency records help clinicians review home adherence and adjust prescriptions.",
    bgClass: "bg-[var(--rm-bg-sand-card)]",
    icon: LineChart,
    href: "#workflows",
  },
];

export function CoreModulesGrid() {
  return (
    <section id="modules" className="py-16 md:py-20">
      <div className="rm-container">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className={`group relative flex flex-col justify-between rounded-[var(--rm-radius-card)] border border-[var(--rm-border)]/70 p-6 transition-transform hover:-translate-y-0.5 ${item.bgClass}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/80 bg-white/90 text-[var(--rm-primary)] shadow-xs">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <a
                    href={item.href}
                    aria-label={`Learn more about ${item.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-[var(--rm-primary)] transition-colors group-hover:bg-[var(--rm-primary)] group-hover:text-white"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>

                <div className="mt-8">
                  <h2 className="text-lg font-bold tracking-tight text-[var(--rm-ink)]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--rm-ink-secondary)]">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
