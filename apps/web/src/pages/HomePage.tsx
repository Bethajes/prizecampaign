import { HeroSection } from "@/components/sections/HeroSection";
import { CampaignSection } from "@/components/sections/CampaignSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { TrustSection } from "@/components/sections/TrustSection";
import { FAQSection } from "@/components/sections/FAQSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CampaignSection />
      <HowItWorksSection />
      <TrustSection />
      <FAQSection />
    </>
  );
}
