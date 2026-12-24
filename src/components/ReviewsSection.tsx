const reviews = [
  "https://api.example.com/Website_team/Backend/Group1171276059_1760099481.webp",
  "https://api.example.com/Website_team/Backend/Group1171276061_1760099482.webp",
  "https://api.example.com/Website_team/Backend/Group1171276062_1760099482.webp",
  "https://api.example.com/Website_team/Backend/Group1171276063_1760099482.webp",
  "https://api.example.com/Website_team/Backend/Group1171276064_1760099482.webp",
  "https://api.example.com/Website_team/Backend/Group1171276065_1760099482.webp",
];

export function ReviewsSection() {
  return (
    <section className="py-16 lg:py-24 bg-background overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8 mb-12">
        <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-center text-foreground">
          Real reviews by real people
        </h2>
      </div>

      {/* Scrolling row 1 */}
      <div className="relative mb-6">
        <div className="flex animate-scroll">
          {[...reviews, ...reviews, ...reviews].map((review, index) => (
            <div
              key={`row1-${index}`}
              className="flex-shrink-0 w-80 lg:w-96 mx-3"
            >
              <img
                src={review}
                alt={`Review ${(index % reviews.length) + 1}`}
                className="w-full h-auto rounded-xl shadow-card"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Scrolling row 2 - reverse direction */}
      <div className="relative">
        <div className="flex animate-scroll-reverse">
          {[...reviews.reverse(), ...reviews, ...reviews].map((review, index) => (
            <div
              key={`row2-${index}`}
              className="flex-shrink-0 w-80 lg:w-96 mx-3"
            >
              <img
                src={review}
                alt={`Review ${(index % reviews.length) + 1}`}
                className="w-full h-auto rounded-xl shadow-card"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
