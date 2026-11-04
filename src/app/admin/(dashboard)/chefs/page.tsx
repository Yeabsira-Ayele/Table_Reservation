import type { Metadata } from 'next';
import { AdminContentManager } from '@/components/admin/AdminContentManager';

export const instant = false;
export const metadata: Metadata = { title: 'Chefs · Admin' };

export default function ChefsPage() {
  return <AdminContentManager kind="chefs" />;
}
