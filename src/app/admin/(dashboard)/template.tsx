import { RouteTransition } from "@/components/ui/route-transition";

export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <RouteTransition>{children}</RouteTransition>;
}
