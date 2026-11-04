import type { Metadata } from 'next';
import { CustomersView } from '@/components/admin/CustomersView';

export const instant = false;
export const metadata: Metadata = { title: 'Customers · Admin' };

export default function CustomersPage() {
  return <CustomersView />;
}
