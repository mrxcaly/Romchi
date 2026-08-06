"use client";

import { useActionState } from "react";
import { createVisitRequestAction } from "@/lib/actions/student";

type Teacher = { id: string; name: string };
type Direction = { id: string; name: string; levels: { id: string; name: string }[] };

export function VisitRequestForm({
  teachers,
  directions,
}: {
  teachers: Teacher[];
  directions: Direction[];
}) {
  const [state, formAction, pending] = useActionState(createVisitRequestAction, undefined);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-sm text-neutral-700">
        Support teacher
        <select
          name="teacherId"
          required
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
        >
          <option value="">Tanlang</option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm text-neutral-700">
        Daraja
        <select
          name="levelId"
          required
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
        >
          <option value="">Tanlang</option>
          {directions.map((d) => (
            <optgroup key={d.id} label={d.name}>
              {d.levels.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      <button
        type="submit"
        disabled={pending || teachers.length === 0}
        className="rounded-md bg-registon-orange px-4 py-2 text-sm font-medium text-white hover:bg-registon-orange-dark disabled:opacity-60"
      >
        {pending ? "Yuborilmoqda..." : "So'rov yuborish"}
      </button>

      {state?.error && <p className="w-full text-sm text-red-600">{state.error}</p>}
      {teachers.length === 0 && (
        <p className="w-full text-sm text-neutral-500">
          Hozircha tasdiqlangan support teacherlar yo&apos;q.
        </p>
      )}
    </form>
  );
}
