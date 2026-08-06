import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";

export default async function TeacherLayout({ children }: LayoutProps<"/teacher">) {
  const session = await auth();
  if (!session?.user || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 bg-white px-6 py-4">
        <div>
          <p className="text-lg font-semibold text-registon-orange-dark">Registon — Support teacher</p>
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
      <main className="p-6">{children}</main>
    </div>
  );
}
