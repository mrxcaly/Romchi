"use client";

import { useActionState } from "react";
import { registerAction } from "@/lib/actions/auth";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, undefined);

  return (
    <form action={formAction} className="flex w-full max-w-sm flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm text-neutral-700">
        Ism familiya
        <input
          type="text"
          name="name"
          required
          minLength={2}
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-neutral-700">
        Email
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-neutral-700">
        Parol
        <input
          type="password"
          name="password"
          required
          minLength={6}
          autoComplete="new-password"
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
        />
      </label>

      <fieldset className="flex flex-col gap-2 text-sm text-neutral-700">
        <legend className="mb-1">Siz kimsiz?</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="role" value="STUDENT" defaultChecked required />
          O&apos;quvchi
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="role" value="TEACHER" />
          Support teacher
        </label>
      </fieldset>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-registon-orange px-4 py-2 font-medium text-white transition hover:bg-registon-orange-dark disabled:opacity-60"
      >
        {pending ? "Yuborilmoqda..." : "Ro'yxatdan o'tish"}
      </button>
    </form>
  );
}
