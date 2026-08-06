"use client";

import { useActionState } from "react";
import { createTestimonialAction } from "@/lib/actions/director";

export function CreateTestimonialForm() {
  const [state, formAction, pending] = useActionState(createTestimonialAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="flex flex-1 flex-col gap-1 text-sm text-neutral-700">
        Muallif ismi
        <input
          type="text"
          name="authorName"
          required
          minLength={2}
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
          placeholder="Masalan: Aziza Karimova"
        />
      </label>
      <label className="flex flex-[2] flex-col gap-1 text-sm text-neutral-700">
        Fikr matni
        <input
          type="text"
          name="text"
          required
          minLength={5}
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
          placeholder="Registonda o'qish juda foydali bo'ldi..."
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
