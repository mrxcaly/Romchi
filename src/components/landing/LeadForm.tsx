"use client";

import { useActionState } from "react";
import { createLeadAction } from "@/lib/actions/lead";

export function LeadForm() {
  const [state, formAction, pending] = useActionState(createLeadAction, undefined);

  if (state?.success) {
    return (
      <div className="rounded-2xl bg-green-50 p-6 text-center">
        <p className="text-lg font-semibold text-green-800">Rahmat!</p>
        <p className="mt-1 text-sm text-green-700">
          Arizangiz qabul qilindi. Tez orada siz bilan bog&apos;lanamiz.
        </p>
      </div>
    );
  }

  const fieldClass =
    "w-full rounded-2xl border-[1.5px] border-transparent bg-registon-cream px-4 py-3.5 text-registon-ink transition focus:border-registon-orange focus:bg-white focus:outline-none";

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-registon-ink-2">
        Ism va familiya
        <input name="name" required minLength={2} placeholder="Masalan: Aziz Karimov" className={fieldClass} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-registon-ink-2">
        Telefon raqam
        <input
          name="phone"
          type="tel"
          required
          placeholder="+998 90 123 45 67"
          className={fieldClass}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-registon-ink-2">
        Qo&apos;shimcha izoh (ixtiyoriy)
        <textarea
          name="message"
          rows={3}
          placeholder="Yosh, daraja yoki qulay vaqtingizni yozing"
          className={fieldClass}
        />
      </label>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="mt-1 rounded-full bg-registon-orange px-6 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-registon-orange-dark disabled:opacity-60"
      >
        {pending ? "Yuborilmoqda..." : "Arizani yuborish"}
      </button>
    </form>
  );
}
