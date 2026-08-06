"use client";

import { useActionState } from "react";
import { uploadGalleryImageAction } from "@/lib/actions/gallery";

export function UploadGalleryImageForm() {
  const [state, formAction, pending] = useActionState(uploadGalleryImageAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="flex flex-col gap-1 text-sm text-neutral-700">
        Rasm (JPG, PNG, WEBP, 5MB gacha)
        <input
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp"
          required
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm outline-registon-orange"
        />
      </label>
      <label className="flex flex-1 flex-col gap-1 text-sm text-neutral-700">
        Izoh (ixtiyoriy)
        <input
          type="text"
          name="caption"
          className="rounded-md border border-neutral-300 px-3 py-2 outline-registon-orange"
          placeholder="Masalan: Ingliz tili darsi"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-registon-orange px-4 py-2 text-sm font-medium text-white hover:bg-registon-orange-dark disabled:opacity-60"
      >
        {pending ? "Yuklanmoqda..." : "Yuklash"}
      </button>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
