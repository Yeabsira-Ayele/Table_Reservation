import type { Metadata } from 'next';
import { TablesView } from '@/components/admin/TablesView';

export const instant = false;
export const metadata: Metadata = { title: 'Availability · Admin' };

export default function AvailabilityPage() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Availability changes immediately and is separate from floor-plan publishing.</p>
      <TablesView />
    </div>
  );
}
