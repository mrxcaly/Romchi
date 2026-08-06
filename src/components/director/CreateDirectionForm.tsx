"use client";

import { useActionState } from "react";
import { createDirectionAction } from "@/lib/actions/director";

export function CreateDirectionForm() {
  const [state, formAction, pending] = useActionState(createDirectionAction, undefined);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-sm text-neutral-700">
        Yangi yo&apos;nalish nomi
        <input
          type="text"
          name="name"
          required
          minLength={2}
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
          placeholder="Masalan: IT"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-registon-orange px-4 py-2 text-sm font-medium text-white hover:bg-registon-orange-dark disabled:opacity-60"
      >
        {pending ? "Qo'shilmoqda..." : "Qo'shish"}
      </button>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
