import clsx from "clsx";
import Image from "next/image";
import { formatPrice } from "@/lib/home-content";
import type { Dish } from "@/types/home";

// One dish: round photo on top, then name, stars, description and price, all centred.
// No cart button on purpose; this site only shows the food.
export default function DishCard({ dish, tone = "card" }: { dish: Dish; tone?: "card" | "soft" }) {
  return (
    <div
      className={clsx(
        "flex h-full flex-col items-center gap-2 rounded-3xl border border-border p-6 text-center shadow-sm",
        tone === "soft" ? "bg-soft" : "bg-card",
      )}
    >
      <div className="mb-2 grid size-36 shrink-0 place-items-center rounded-full bg-border/60 shadow-lg">
        {dish.image ? (
          <Image src={dish.image} alt="" width={112} height={112} className="size-28 rounded-full object-cover" />
        ) : (
          <span aria-hidden className="size-28 rounded-full" style={{ backgroundColor: dish.color }} />
        )}
      </div>
      <h3 className="font-serif text-xl font-semibold">{dish.name}</h3>
      <p role="img" aria-label={`${dish.rating} out of 5 stars`} className="tracking-widest text-accent">
        {"★".repeat(dish.rating)}
        {"☆".repeat(5 - dish.rating)}
      </p>
      <p className="text-sm text-muted-foreground">{dish.description}</p>
      <p className="mt-auto pt-3 font-serif text-2xl font-semibold">{formatPrice(dish.price)}</p>
    </div>
  );
}
