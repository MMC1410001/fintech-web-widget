import { useState, useEffect } from "react";
import { Phone, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PricingCard } from "./PricingCard";

const rotatingWords = [
  "finances",
  "investments",
  "insurance",
  "taxes",
  "retirement",
  "loans",
  "expenses",
];

export function HeroSection() {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentWordIndex((prev) => (prev + 1) % rotatingWords.length);
        setIsAnimating(false);
      }, 150);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    "Created by Qualified Financial Advisors (CFP™, CWM®, CFA, CA, NISM XA & XB)",
    "End-to-end execution",
    "Zero commission",
  ];

  return (
    <section className="pt-24 lg:pt-32 pb-16 lg:pb-24 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl leading-tight text-foreground">
                <span className="block">We plan your</span>
                <span
                  className={`text-primary block h-[1.2em] overflow-hidden transition-opacity duration-150 ${isAnimating ? "opacity-0" : "opacity-100"
                    }`}
                >
                  {rotatingWords[currentWordIndex]}
                </span>
              </h1>

              <h2 className="text-lg md:text-xl text-primary font-medium">
                Get your first financial plan free
              </h2>
            </div>

            <ul className="space-y-4">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="mt-1 w-5 h-5 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-finance-green" />
                  </div>
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>

            <Button
              size="lg"
              className="bg-foreground hover:bg-foreground/90 text-primary-foreground rounded-full px-8 py-6 text-base font-medium"
            >
              <Phone className="w-5 h-5 mr-2" />
              Book a free consultation
            </Button>
          </div>

          {/* Right Content - Pricing Card */}
          <div className="lg:pl-8 lg:ml-4">
            <PricingCard />
          </div>
        </div>
      </div>
    </section>
  );
}
