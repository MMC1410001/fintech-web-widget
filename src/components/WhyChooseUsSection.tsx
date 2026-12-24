import { useState } from "react";
import { Phone, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const questions = [
  {
    question: "Is investment planning = financial planning?",
    isActive: false,
  },
  {
    question: "Who is a Qualified Financial Advisor?",
    isActive: false,
  },
  {
    question: "How much do you pay?",
    isActive: false,
  },
];

const benefits = [
  "Clear plan: where you stand currently + exact steps forward.",
  "Dedicated Qualified Financial Advisor.",
  "Not just advice, but full execution assistance.",
  "First consultation is free. After that, ₹2499 per consultation.",
];

export function WhyChooseUsSection() {
  const [activeQuestion, setActiveQuestion] = useState<number | null>(null);

  return (
    <section className="py-16 lg:py-24 bg-muted/30">
      <div className="container mx-auto px-4 lg:px-8">
        <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-center text-foreground mb-12">
          Why choose us?
        </h2>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left - Questions */}
          <div className="space-y-4">
            {questions.map((item, index) => (
              <button
                key={index}
                onClick={() => setActiveQuestion(activeQuestion === index ? null : index)}
                className={`w-full text-left p-6 rounded-xl border transition-all ${
                  activeQuestion === index
                    ? "bg-primary/10 border-primary"
                    : "bg-card border-border hover:border-primary/50"
                }`}
              >
                <span className="text-lg font-medium text-foreground">
                  {item.question}
                </span>
              </button>
            ))}
          </div>

          {/* Right - Benefits */}
          <div className="space-y-6">
            <ul className="space-y-4">
              {benefits.map((benefit, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="mt-1 w-5 h-5 rounded-full bg-finance-green flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </div>
                  <span className="text-foreground">{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4">
              <p className="text-muted-foreground mb-4">
                One Qualified Financial Advisor for all financial needs.
              </p>
              <p className="text-muted-foreground mb-6">
                Investment, tax, insurance, loans, and retirement.
              </p>

              <Button 
                size="lg" 
                className="bg-foreground hover:bg-foreground/90 text-primary-foreground rounded-full px-8"
              >
                <Phone className="w-5 h-5 mr-2" />
                Book a free consultation
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
