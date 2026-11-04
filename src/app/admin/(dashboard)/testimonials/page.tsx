import type { Metadata } from 'next';
import { AdminContentManager } from '@/components/admin/AdminContentManager';

export const instant = false;
export const metadata: Metadata = { title: 'Testimonials · Admin' };

export default function TestimonialsPage() {
  return <AdminContentManager kind="testimonials" />;
}
