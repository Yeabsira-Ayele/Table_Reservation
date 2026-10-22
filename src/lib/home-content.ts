import type { BreakfastItem, Chef, ContactDetails, MenuCategory, MenuItem, Review } from "@/types/home";

export const BREAKFAST_HOURS = "Served daily 7:00 AM – 11:00 AM";

export const BREAKFAST_ITEMS: BreakfastItem[] = [
  { id: "b1", name: "Sunrise Plate", description: "Two eggs your way, toasted sourdough and roasted tomato.", price: 12, rating: 5, color: "#f1c244" },
  { id: "b2", name: "Pancake Stack", description: "Fluffy pancakes with honey butter and seasonal fruit.", price: 10, rating: 4, color: "#d9a05b" },
  { id: "b3", name: "Avocado Toast", description: "Smashed avocado, chili flakes and a poached egg on rye.", price: 11, rating: 5, color: "#8db35a" },
  { id: "b4", name: "Coffee and Pastry", description: "Fresh brewed coffee with a warm butter croissant.", price: 7, rating: 4, color: "#7a4a26", image: "/dishes/coffee.jpg" },
];

export const MENU_CATEGORIES: MenuCategory[] = ["Starters", "Mains", "Desserts", "Drinks"];

export const MENU_ITEMS: MenuItem[] = [
  { id: "m1", category: "Starters", name: "Rosemary Focaccia", description: "Baked with tomato, olives and rosemary, finished with olive oil.", price: 7, rating: 5, color: "#e9c46a", image: "/dishes/focaccia.jpg" },
  { id: "m2", category: "Starters", name: "Prosciutto", description: "Thin-sliced cured ham served with green olives.", price: 12, rating: 4, color: "#e5989b", image: "/dishes/prosciutto.jpg" },
  { id: "m3", category: "Starters", name: "Arancini", description: "Crisp rice balls in tomato sauce with shaved parmesan.", price: 9, rating: 5, color: "#e08a3c", image: "/dishes/arancini.jpg" },
  { id: "m4", category: "Starters", name: "Ribollita", description: "Tuscan white bean and greens soup with toasted bread.", price: 8, rating: 4, color: "#a8b66a", image: "/dishes/ribollita.jpg" },
  { id: "m5", category: "Starters", name: "Crispy Calamari", description: "Lightly fried, with a golden saffron dip.", price: 11, rating: 4, color: "#e9c46a", image: "/dishes/crispy-calamari.jpg" },
  { id: "m6", category: "Starters", name: "Garden Salad", description: "Seasonal greens, herbs and a citrus dressing.", price: 9, rating: 5, color: "#7ba84a", image: "/dishes/garden-salad.jpg" },

  { id: "m7", category: "Mains", name: "Spaghetti Carbonara", description: "Crisp pancetta, egg, pecorino and black pepper.", price: 17, rating: 5, color: "#e9c46a", image: "/dishes/carbonara.jpg" },
  { id: "m8", category: "Mains", name: "Lasagne", description: "Layers of fresh pasta, slow-cooked ragù and béchamel.", price: 19, rating: 5, color: "#d8532f", image: "/dishes/lasagne.jpg" },
  { id: "m9", category: "Mains", name: "Mushroom Risotto", description: "Creamy rice with roasted mushrooms and fresh basil.", price: 18, rating: 4, color: "#8c6a4a", image: "/dishes/mushroom-risotto.jpg" },
  { id: "m10", category: "Mains", name: "Bottarga Pasta", description: "Spaghetti with fresh tomato, parsley and seafood.", price: 24, rating: 5, color: "#e5784a", image: "/dishes/bottarga-pasta.jpg" },
  { id: "m11", category: "Mains", name: "Roast Chicken", description: "Whole roasted chicken with thyme and pan juices.", price: 22, rating: 5, color: "#e8872e", image: "/dishes/roast-chicken.jpg" },
  { id: "m12", category: "Mains", name: "Grilled Salmon", description: "Charred salmon, roasted vegetables and herb butter.", price: 26, rating: 5, color: "#e5784a", image: "/dishes/grilled-salmon.jpg" },

  { id: "m13", category: "Desserts", name: "Honey Cake", description: "Layered sponge with whipped cream and toasted nuts.", price: 9, rating: 5, color: "#d9a05b", image: "/dishes/honey-cake.jpg" },
  { id: "m14", category: "Desserts", name: "Chocolate Pot", description: "Dark chocolate cream with sea salt.", price: 8, rating: 4, color: "#5c3a21", image: "/dishes/chocolate-pot.jpg" },

  { id: "m15", category: "Drinks", name: "Fresh Lemonade", description: "Pressed lemon, mint and a little honey.", price: 5, rating: 4, color: "#f2dd6e", image: "/dishes/fresh-lemonade.jpg" },
  { id: "m16", category: "Drinks", name: "Spiced Tea", description: "House blend with cardamom and cinnamon.", price: 4, rating: 5, color: "#a8643a", image: "/dishes/spiced-tea.jpg" },
  { id: "m17", category: "Drinks", name: "Macchiato", description: "Espresso marked with a spoon of milk foam.", price: 4, rating: 5, color: "#7a4a26", image: "/dishes/macchiato.jpg" },
];

export const CHEFS: Chef[] = [
  { id: "c1", name: "Marco Rossi", role: "Head Chef", bio: "Trained in Rome and Florence, Marco is known for his slow-braised lamb with saffron and rosemary.", image: "/chefs/headchef.jpg" },
  { id: "c2", name: "Francesca Bianchi", role: "Pastry Chef", bio: "A pastry specialist with 10 years of experience, Francesca's signature is a warm honey-almond tart with vanilla cream.", image: "/chefs/chef-2.jpg" },
  { id: "c3", name: "Giulia Conti", role: "Grill Chef", bio: "Giulia grew up cooking over open fire, and her charcoal-grilled ribeye with herb butter is the dish guests ask for by name.", image: "/chefs/chef-3.jpg" },
];
export const REVIEWS: Review[] = [
  { id: "r1", rating: 5, author: "Emily Carter", quote: "Every dish tasted fresh and carefully made, and the warm lighting made the whole evening feel special. We stayed for hours." },
  { id: "r2", rating: 5, author: "Michael Thompson", quote: "The staff were attentive without being pushy, and our table was ready the minute we arrived. Easily the best service we've had in months." },
  { id: "r3", rating: 4, author: "Jason Miller", quote: "The braised lamb was tender and full of flavor, and I'm already planning to come back for it. Dessert was a lovely finish too." },
];

export const CONTACT: ContactDetails = {
  address: "Av. Álvaro Obregón 123, Col. Roma Norte, 06700 Ciudad de México, CDMX, México",
  phone: "+52 55 5555 0123",
  email: "reservations@saffrontable.mx",
  hours: "Mon–Thu 1:00 PM – 10:00 PM · Fri–Sun 1:00 PM – 11:30 PM",
};


const priceFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const formatPrice = (value: number) => priceFormat.format(value);