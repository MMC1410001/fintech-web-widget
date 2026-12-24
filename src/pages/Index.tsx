import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { MoneySignSection } from "@/components/MoneySignSection";
import { WhyChooseUsSection } from "@/components/WhyChooseUsSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { NewsSection } from "@/components/NewsSection";
import { Footer } from "@/components/Footer";
import { AcmevoiceVoiceWidget } from "@/components/AcmevoiceVoiceWidget";
import { WhatsAppButton } from "@/components/WhatsAppButton";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <HeroSection />
        <MoneySignSection />
        <WhyChooseUsSection />
        <ReviewsSection />
        <NewsSection />
      </main>
      
      <Footer />
      
      {/* Floating widgets */}
    </div>
  );
};

export default Index;
