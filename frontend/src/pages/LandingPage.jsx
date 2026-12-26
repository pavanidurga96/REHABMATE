import { Navbar } from "../components/landing/Navbar";
import { HeroSection } from "../components/landing/HeroSection";
import { CoreModulesGrid } from "../components/landing/CoreModulesGrid";
import { WorkflowSplitSection } from "../components/landing/WorkflowSplitSection";
import { CapabilityStrip } from "../components/landing/CapabilityStrip";
import { ClinicalScopeSection } from "../components/landing/ClinicalScopeSection";
import { RoadmapBanner } from "../components/landing/RoadmapBanner";
import { Footer } from "../components/landing/Footer";

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--rm-bg-page)] text-[var(--rm-ink)]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <CoreModulesGrid />
        <WorkflowSplitSection />
        <CapabilityStrip />
        <ClinicalScopeSection />
        <RoadmapBanner />
      </main>
      <Footer />
    </div>
  );
}
