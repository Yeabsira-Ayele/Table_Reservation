import { RouteTransition } from "@/components/ui/route-transition";

export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  return <RouteTransition>{children}</RouteTransition>;
}
