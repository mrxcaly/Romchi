"use client";

import { useActionState } from "react";
import { changePasswordAction } from "@/lib/actions/auth";

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, undefined);

  return (
    <form action={formAction} className="flex max-w-sm flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm text-neutral-700">
        Joriy parol
        <input
          type="password"
          name="currentPassword"
          required
          autoComplete="current-password"
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-neutral-700">
        Yangi parol
        <input
          type="password"
          name="newPassword"
          required
          minLength={6}
          autoComplete="new-password"
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-neutral-700">
        Yangi parolni qayta kiriting
        <input
          type="password"
          name="confirmPassword"
          required
          minLength={6}
          autoComplete="new-password"
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
        />
      </label>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-700">Parol muvaffaqiyatli almashtirildi.</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-fit rounded-md bg-registon-orange px-4 py-2 text-sm font-medium text-white hover:bg-registon-orange-dark disabled:opacity-60"
      >
        {pending ? "Saqlanmoqda..." : "Parolni almashtirish"}
      </button>
    </form>
  );
}
