import { MENU_CATEGORIES, MENU_ITEMS } from "@/lib/home-content";
import MenuTabs from "./MenuTabs";
import { Section } from "./Section";

export default function MenuSection() {
  return (
    <Section id="menu" align="center" title="Our regular menu">
      <MenuTabs items={MENU_ITEMS} categories={MENU_CATEGORIES} />
    </Section>
  );
}
