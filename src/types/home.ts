export type Rating = 1 | 2 | 3 | 4 | 5;

export type Dish = {
  id: string;
  name: string;
  description: string;
  price: number;
  rating: Rating;
  color: string;
  image?: string;
};

export type MenuCategory = "Starters" | "Mains" | "Desserts" | "Drinks";

export type MenuItem = Dish & { category: MenuCategory };

export type BreakfastItem = Dish;

export type Chef = {
  id: string;
  name: string;
  role: string;
  bio: string;
  image?: string;
};

export type Review = {
  id: string;
  quote: string;
  author: string;
  rating: Rating;
};

export type ContactDetails = {
  address: string;
  phone: string;
  email: string;
  hours: string;
};