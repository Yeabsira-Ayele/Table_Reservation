import type { Metadata } from 'next';
import { MenuView } from '@/components/admin/MenuView';

export const instant = false;
export const metadata: Metadata = { title: 'Menu · Admin' };

export default function MenuPage() {
  return <MenuView />;
}
