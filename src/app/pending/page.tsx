import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";

export default async function PendingPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.isApproved) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-registon-cream px-6 text-center">
      <h1 className="text-2xl font-semibold text-registon-orange-dark">
        Hisobingiz tasdiqlanishini kutmoqda
      </h1>
      <p className="max-w-md text-neutral-700">
        Ro&apos;yxatdan o&apos;tganingiz uchun rahmat, {session.user.name}. Direktor
        hisobingizni tasdiqlagach, tizimga to&apos;liq kira olasiz.
      </p>
      <form action={logoutAction}>
        <button
          type="submit"
          className="rounded-md border border-registon-orange px-4 py-2 text-registon-orange-dark hover:bg-registon-orange hover:text-white"
        >
          Chiqish
        </button>
      </form>
    </main>
  );
}
