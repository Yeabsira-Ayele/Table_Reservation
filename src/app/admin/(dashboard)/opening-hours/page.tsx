import type { Metadata } from 'next';
import { OpeningHoursView } from '@/components/admin/OpeningHoursView';

export const instant = false;
export const metadata: Metadata = { title: 'Opening hours · Admin' };

export default function OpeningHoursPage() {
  return <OpeningHoursView />;
}
