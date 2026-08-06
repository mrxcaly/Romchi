import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";

const navItems = [
  { href: "/director", label: "Umumiy ko'rinish" },
  { href: "/director/users", label: "Foydalanuvchilar" },
  { href: "/director/directions", label: "Yo'nalish va darajalar" },
  { href: "/director/content", label: "Sayt kontenti" },
  { href: "/director/testimonials", label: "Fikr-mulohazalar" },
  { href: "/director/gallery", label: "Galereya" },
  { href: "/director/leads", label: "Mijozlar arizalari" },
  { href: "/director/audit", label: "Loglar" },
  { href: "/director/settings", label: "Sozlamalar" },
];

export default async function DirectorLayout({ children }: LayoutProps<"/director">) {
  const session = await auth();
  if (!session?.user || session.user.role !== "DIRECTOR") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 bg-white px-6 py-4">
        <div>
          <p className="text-lg font-semibold text-registon-orange-dark">Registon — Direktor paneli</p>
          <p className="text-sm text-neutral-500">{session.user.name}</p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-100"
          >
            Chiqish
          </button>
        </form>
      </header>
      <nav className="flex flex-wrap gap-2 border-b border-neutral-200 bg-white px-6 py-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-md px-3 py-1.5 text-sm text-neutral-700 hover:bg-registon-cream hover:text-registon-orange-dark"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <main className="p-6">{children}</main>
    </div>
  );
}
