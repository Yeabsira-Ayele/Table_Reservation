import AboutSection from "@/components/home/AboutSection";

import ChefsSection from "@/components/home/ChefsSection";
import ContactSection from "@/components/home/ContactSection";
import HeroSection from "@/components/home/HeroSection";
import MenuSection from "@/components/home/MenuSection";
import RestaurantSection from "@/components/home/RestaurantSection";
import ReviewsSection from "@/components/home/ReviewsSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <div id="restaurant" className="scroll-mt-20"><RestaurantSection /></div>
      <div id="about" className="scroll-mt-20"><AboutSection /></div>

      <div id="chefs" className="scroll-mt-20"><ChefsSection /></div>
      <div id="menu" className="scroll-mt-20"><MenuSection /></div>
      <div id="reviews" className="scroll-mt-20"><ReviewsSection /></div>
      <div id="contact" className="scroll-mt-20"><ContactSection /></div>
    </>
  );
}