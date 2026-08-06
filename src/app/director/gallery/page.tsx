import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { deleteGalleryImageAction } from "@/lib/actions/gallery";
import { UploadGalleryImageForm } from "@/components/director/UploadGalleryImageForm";

export default async function DirectorGalleryPage() {
  const images = await prisma.galleryImage.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-700">Yangi rasm yuklash</h2>
        <UploadGalleryImageForm />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((image) => (
          <div key={image.id} className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
            <div className="relative h-32 w-full">
              <Image src={image.imagePath} alt={image.caption ?? ""} fill className="object-cover" />
            </div>
            <div className="flex items-center justify-between gap-2 p-2">
              <p className="truncate text-xs text-neutral-600">{image.caption || "—"}</p>
              <form action={deleteGalleryImageAction.bind(null, image.id)}>
                <button
                  type="submit"
                  className="shrink-0 rounded-md border border-red-300 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                >
                  O&apos;chirish
                </button>
              </form>
            </div>
          </div>
        ))}
        {images.length === 0 && (
          <p className="col-span-full text-sm text-neutral-500">Hozircha rasmlar yuklanmagan.</p>
        )}
      </div>
    </div>
  );
}
