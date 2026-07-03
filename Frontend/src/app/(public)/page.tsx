import React from "react";
import HeroSection from "@/components/landing/hero-section";
import FeaturesSection from "@/components/landing/features-section";
import WhyUsSection from "@/components/landing/why-us-section";
import WorkflowSection from "@/components/landing/workflow-section";
import PricingSection from "@/components/landing/pricing-section";
import TestimonialsSection from "@/components/landing/testimonials-section";
import CTASection from "@/components/landing/cta-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <WhyUsSection />
      <WorkflowSection />
      <PricingSection />
      <TestimonialsSection />
      <CTASection />
    </>
  );
}
