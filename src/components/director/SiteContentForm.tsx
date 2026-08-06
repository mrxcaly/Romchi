"use client";

import { useActionState, useState } from "react";
import { updateSiteContentAction } from "@/lib/actions/director";

type SiteContentValues = {
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  address: string;
  phone: string;
  mapUrl: string | null;
};

const fieldClass =
  "rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange";

export function SiteContentForm({ initial }: { initial: SiteContentValues }) {
  const [state, formAction, pending] = useActionState(updateSiteContentAction, undefined);
  const [values, setValues] = useState(initial);

  const update = (key: keyof SiteContentValues) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setValues((v) => ({ ...v, [key]: e.target.value }));

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form action={formAction} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-neutral-700">
          Bosh sarlavha
          <input
            name="heroTitle"
            value={values.heroTitle}
            onChange={update("heroTitle")}
            required
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-neutral-700">
          Kichik sarlavha
          <input
            name="heroSubtitle"
            value={values.heroSubtitle}
            onChange={update("heroSubtitle")}
            required
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-neutral-700">
          Markaz haqida matn
          <textarea
            name="aboutText"
            value={values.aboutText}
            onChange={update("aboutText")}
            required
            rows={4}
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-neutral-700">
          Manzil
          <input
            name="address"
            value={values.address}
            onChange={update("address")}
            required
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-neutral-700">
          Telefon
          <input
            name="phone"
            value={values.phone}
            onChange={update("phone")}
            required
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-neutral-700">
          Xarita havolasi (ixtiyoriy)
          <input
            name="mapUrl"
            value={values.mapUrl ?? ""}
            onChange={update("mapUrl")}
            type="url"
            placeholder="https://maps.google.com/..."
            className={fieldClass}
          />
        </label>

        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state?.success && <p className="text-sm text-green-700">Saqlandi.</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-fit rounded-md bg-registon-orange px-4 py-2 text-sm font-medium text-white hover:bg-registon-orange-dark disabled:opacity-60"
        >
          {pending ? "Saqlanmoqda..." : "Saqlash"}
        </button>
      </form>

      <div className="lg:sticky lg:top-6 lg:self-start">
        <p className="mb-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase">
          Oldindan ko&apos;rish
        </p>
        <div className="overflow-hidden rounded-2xl border border-neutral-200 shadow-lg">
          <div className="flex items-center gap-1.5 bg-neutral-100 px-3 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
          </div>
          <div
            className="flex flex-col items-center gap-2 px-6 py-10 text-center text-white"
            style={{
              background:
                "linear-gradient(160deg, #ff7a3c 0%, var(--registon-orange) 45%, var(--registon-orange-dark) 100%)",
            }}
          >
            <h3 className="text-xl font-bold tracking-tight">{values.heroTitle || "Bosh sarlavha"}</h3>
            <p className="text-sm text-white/90">{values.heroSubtitle || "Kichik sarlavha"}</p>
          </div>
          <div className="flex flex-col gap-2 bg-white px-6 py-6 text-left">
            <h4 className="text-sm font-semibold text-registon-orange-dark">Markaz haqida</h4>
            <p className="text-xs leading-5 text-neutral-600">
              {values.aboutText || "Markaz haqida matn shu yerda ko'rinadi."}
            </p>
            <div className="mt-2 flex flex-col gap-1 text-xs text-neutral-700">
              <p>
                <span className="font-medium text-neutral-900">Manzil:</span> {values.address || "—"}
              </p>
              <p>
                <span className="font-medium text-neutral-900">Telefon:</span> {values.phone || "—"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
