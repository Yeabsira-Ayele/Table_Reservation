import { REVIEWS } from "@/lib/home-content";
import { Section } from "./Section";

export default function ReviewsSection() {
  return (
    <Section id="reviews" title="What our guests say">
      <ul className="grid gap-4 md:grid-cols-3">
        {REVIEWS.map((review) => (
          <li key={review.id}>
            <div className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-soft p-5">
              <p role="img" aria-label={`${review.rating} out of 5 stars`} className="text-accent">
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </p>
              <blockquote className="flex-1 text-sm leading-relaxed text-muted-foreground">{review.quote}</blockquote>
              <p className="font-semibold">{review.author}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
