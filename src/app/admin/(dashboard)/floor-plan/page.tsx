import type { Metadata } from 'next';
import { FloorPlanView } from '@/components/admin/FloorPlanView';

export const instant = false;
export const metadata: Metadata = { title: 'Floor plan · Admin' };

export default function FloorPlanPage() {
  return <FloorPlanView />;
}
