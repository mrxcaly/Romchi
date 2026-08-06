import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-registon-cream px-6">
      <h1 className="text-2xl font-semibold text-registon-orange-dark">Tizimga kirish</h1>
      <LoginForm callbackUrl={callbackUrl} />
      <p className="text-sm text-neutral-600">
        Akkountingiz yo&apos;qmi?{" "}
        <Link href="/register" className="text-registon-orange-dark underline">
          Ro&apos;yxatdan o&apos;ting
        </Link>
      </p>
      <Link href="/" className="text-sm text-neutral-500 underline">
        Bosh sahifaga qaytish
      </Link>
    </main>
  );
}
