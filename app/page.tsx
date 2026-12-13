export const dynamic = "force-dynamic";

import { getCurrentUser } from "@/lib/auth";
import "./landing.css";
import LandingHeader from "@/components/landing/LandingHeader";
import HeroSection from "@/components/landing/HeroSection";
import CampusStrip from "@/components/landing/CampusStrip";
import AssessmentSection from "@/components/landing/AssessmentSection";
import LearningModulesSection from "@/components/landing/LearningModulesSection";
import DemoSection from "@/components/landing/DemoSection";
import FaqSection from "@/components/landing/FaqSection";
import FinalCtaSection from "@/components/landing/FinalCtaSection";
import LandingFooter from "@/components/landing/LandingFooter";

export default async function HomePage() {
  const user = await getCurrentUser();
  const destination = user
    ? user.role === "ADMIN"
      ? "/admin/dashboard"
      : "/student"
    : "/register";

  return (
    <div className="prism-landing" id="top">
      <a href="#landing-main" className="landing-skip">
        Langsung ke konten
      </a>
      <LandingHeader user={user} />
      <main id="landing-main" tabIndex={-1}>
        <HeroSection user={user} />
        <CampusStrip />
        <AssessmentSection />
        <LearningModulesSection />
        <DemoSection />
        <FaqSection />
        <FinalCtaSection user={user} destination={destination} />
      </main>
      <LandingFooter user={user} destination={destination} />
    </div>
  );
}
