import type { Metadata } from "next";
import { ContactMessagesView } from "@/components/admin/ContactMessagesView";

export const instant = false;
export const metadata: Metadata = { title: "Contact messages · Admin" };

export default function ContactMessagesPage() {
  return <ContactMessagesView />;
}
