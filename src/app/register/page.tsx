import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-registon-cream px-6 py-12">
      <h1 className="text-2xl font-semibold text-registon-orange-dark">Ro&apos;yxatdan o&apos;tish</h1>
      <p className="max-w-sm text-center text-sm text-neutral-600">
        Ro&apos;yxatdan o&apos;tgandan so&apos;ng, direktor hisobingizni tasdiqlaguncha kuting.
      </p>
      <RegisterForm />
      <p className="text-sm text-neutral-600">
        Akkountingiz bormi?{" "}
        <Link href="/login" className="text-registon-orange-dark underline">
          Kirish
        </Link>
      </p>
      <Link href="/" className="text-sm text-neutral-500 underline">
        Bosh sahifaga qaytish
      </Link>
    </main>
  );
}
