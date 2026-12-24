const newsItems = [
  {
    image: "https://api.example.com/Website_team/Backend/buying-land-at-a-price-higher-than-government-valuation-can-banks-fund-the-gap-and-what-loan-options-work-best_1765779795.avif",
    logo: "https://api.example.com/Website_team/Backend/bt-money-today-logo_1753359951.png",
    title: "Buying land at a price higher than government valuation: Can banks fund the gap and what loan options work best?",
  },
  {
    image: "https://api.example.com/Website_team/Backend/the-heirs-dilemma-why-silence-around-money-is-leaving-families-unprepared_1765779712.avif",
    logo: "https://api.example.com/Website_team/Backend/india-today_1755195397.svg",
    title: "The heir's dilemma: Why silence around money is leaving families unprepared",
  },
];

export function NewsSection() {
  return (
    <section className="py-16 lg:py-24 bg-muted/30">
      <div className="container mx-auto px-4 lg:px-8">
        <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-center text-foreground mb-12">
          In the news
        </h2>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {newsItems.map((item, index) => (
            <article
              key={index}
              className="bg-card rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-shadow group cursor-pointer"
            >
              <div className="aspect-video overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div className="p-6">
                <div className="h-8 mb-4">
                  <img
                    src={item.logo}
                    alt="Publication logo"
                    className="h-full w-auto object-contain"
                    loading="lazy"
                  />
                </div>
                <h3 className="font-serif text-lg lg:text-xl text-foreground mb-4 line-clamp-2">
                  {item.title}
                </h3>
                <a href="#" className="text-primary font-medium hover:underline">
                  Read full article →
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
