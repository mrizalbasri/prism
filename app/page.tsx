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
import LandingMotion from "@/components/landing/LandingMotion";

export default async function HomePage() {
  const user = await getCurrentUser();
  const isAuthenticated = Boolean(user);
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
      <LandingHeader isAuthenticated={isAuthenticated} destination={destination} />
      <main id="landing-main" tabIndex={-1}>
        <HeroSection isAuthenticated={isAuthenticated} destination={destination} />
        <CampusStrip />
        <AssessmentSection />
        <LearningModulesSection />
        <DemoSection />
        <FaqSection />
        <FinalCtaSection isAuthenticated={isAuthenticated} destination={destination} />
      </main>
      <LandingFooter isAuthenticated={isAuthenticated} destination={destination} />
      <LandingMotion />
    </div>
  );
}
