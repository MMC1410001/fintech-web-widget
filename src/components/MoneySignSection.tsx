import { Button } from "@/components/ui/button";

export function MoneySignSection() {
  return (
    <section className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left - Illustration */}
          <div className="flex justify-center">
            <div className="relative">
              {/* Abstract bird/animal illustration placeholder */}
              <div className="w-80 h-80 lg:w-96 lg:h-96 relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full blur-3xl"></div>
                <img 
                  src="https://api.example.com/images/hero/back.svg" 
                  alt="MoneySign Illustration" 
                  className="relative z-10 w-full h-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* Right - Content */}
          <div className="space-y-6">
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-foreground">
              Start with your MoneySign®
            </h2>
            
            <p className="text-lg text-muted-foreground leading-relaxed">
              Financial decisions are driven by emotions, not just logic. That's why we start financial planning with your{" "}
              <strong className="text-foreground">
                MoneySign®, the world's only patented financial personality assessment.
              </strong>{" "}
              It reveals how you think and feel about money, so we can build a personalised financial plan that truly aligns with you.
            </p>

            {/* Patent certificates */}
            <div className="flex gap-4 py-4">
              <div className="w-32 h-40 bg-muted rounded-lg flex items-center justify-center overflow-hidden shadow-sm">
                <img 
                  src="https://api.example.com/_next/image?url=%2Fimages%2Fhero%2Facmefinance_1.png&w=384&q=90"
                  alt="Indian Patent Certificate"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-32 h-40 bg-muted rounded-lg flex items-center justify-center overflow-hidden shadow-sm">
                <img 
                  src="https://api.example.com/_next/image?url=%2Fimages%2Fhero%2Facmefinance_2.png&w=384&q=90"
                  alt="US Patent Certificate"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-4">
              <Button variant="outline" className="border-foreground text-foreground hover:bg-foreground hover:text-primary-foreground">
                Know more about MoneySign®
              </Button>
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                Science behind MoneySign®
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
