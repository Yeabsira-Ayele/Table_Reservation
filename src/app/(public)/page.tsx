import AboutSection from "@/components/home/AboutSection";

import ChefsSection from "@/components/home/ChefsSection";
import ContactSection from "@/components/home/ContactSection";
import HeroSection from "@/components/home/HeroSection";
import MenuSection from "@/components/home/MenuSection";
import RestaurantSection from "@/components/home/RestaurantSection";
import ReviewsSection from "@/components/home/ReviewsSection";
import UnifiedLayoutViewer from "@/components/UnifiedLayoutViewer";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <section id="restaurant" className="scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Our Live Restaurant Layout</h2>
            <p className="mt-3 text-base opacity-70">Explore the published floor plan in 3D.</p>
          </div>
          <div className="h-[70vh] min-h-[520px] w-full overflow-hidden rounded-xl bg-black shadow-xl">
            <UnifiedLayoutViewer />
          </div>
        </div>
      </section>
      <div id="reservations" className="scroll-mt-20"><RestaurantSection /></div>
      <div id="about" className="scroll-mt-20"><AboutSection /></div>

      <div id="chefs" className="scroll-mt-20"><ChefsSection /></div>
      <div id="menu" className="scroll-mt-20"><MenuSection /></div>
      <div id="reviews" className="scroll-mt-20"><ReviewsSection /></div>
      <div id="contact" className="scroll-mt-20"><ContactSection /></div>
    </>
  );
}