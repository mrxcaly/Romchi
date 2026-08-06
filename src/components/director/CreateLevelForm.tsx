"use client";

import { useActionState } from "react";
import { createLevelAction } from "@/lib/actions/director";

export function CreateLevelForm({ directionId }: { directionId: string }) {
  const [state, formAction, pending] = useActionState(createLevelAction, undefined);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="directionId" value={directionId} />
      <label className="flex flex-col gap-1 text-xs text-neutral-600">
        Yangi daraja
        <input
          type="text"
          name="name"
          required
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm outline-registon-orange"
          placeholder="Masalan: Beginner"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-registon-orange px-3 py-1 text-xs font-medium text-registon-orange-dark hover:bg-registon-cream disabled:opacity-60"
      >
        {pending ? "..." : "Qo'shish"}
      </button>
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
    </form>
  );
}
