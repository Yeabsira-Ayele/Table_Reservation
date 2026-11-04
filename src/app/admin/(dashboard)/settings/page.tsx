import type { Metadata } from 'next';
import { SettingsView } from '@/components/admin/SettingsView';

export const instant = false;
export const metadata: Metadata = { title: 'Settings · Admin' };

export default function SettingsPage() {
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-semibold">Settings</h1>
      <SettingsView />
    </>
  );
}
