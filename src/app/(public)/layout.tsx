import Link from "next/link";
import Navbar from "@/components/layout/Navbar";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-6">{children}</main>
      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        <Link href="/admin/login" className="underline-offset-4 hover:underline">Staff login</Link>
      </footer>
    </>
  );
}
