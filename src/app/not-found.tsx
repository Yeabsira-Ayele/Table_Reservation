import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";

export default function NotFound() {
  return (
    <main>
      <StateMessage title="Page not found" description="The page you're looking for doesn't exist or has moved.">
        <Link href="/" className={buttonVariants()}>Book a table</Link>
      </StateMessage>
    </main>
  );
}
