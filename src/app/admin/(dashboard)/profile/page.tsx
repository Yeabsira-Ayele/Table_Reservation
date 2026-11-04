import type { Metadata } from 'next';
import { RestaurantProfileView } from '@/components/admin/RestaurantProfileView';

export const instant = false;
export const metadata: Metadata = { title: 'Restaurant profile · Admin' };

export default function RestaurantProfilePage() {
  return <RestaurantProfileView />;
}
