import Link from "next/link";
import { SignOutButton } from "@/components/admin/SignOutButton";

export function AdminHeader() {
  return (
    <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
      <Link href="/admin" className="font-serif text-xl font-semibold text-primary">
        Saffron Table <span className="font-sans text-sm font-normal text-muted-foreground">Admin</span>
      </Link>
      <SignOutButton />
    </div>
  );
}
