import { RouteTransition } from "@/components/ui/route-transition";

export default function LoginTemplate({ children }: { children: React.ReactNode }) {
  return <RouteTransition>{children}</RouteTransition>;
}
