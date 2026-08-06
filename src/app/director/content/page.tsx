import { prisma } from "@/lib/prisma";
import { SiteContentForm } from "@/components/director/SiteContentForm";

export default async function DirectorContentPage() {
  const content = await prisma.siteContent.findUnique({ where: { id: "main" } });

  const initial = {
    heroTitle: content?.heroTitle ?? "",
    heroSubtitle: content?.heroSubtitle ?? "",
    aboutText: content?.aboutText ?? "",
    address: content?.address ?? "",
    phone: content?.phone ?? "",
    mapUrl: content?.mapUrl ?? "",
  };

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-6">
      <h2 className="mb-4 text-base font-semibold text-registon-orange-dark">
        Mijozlar sahifasi kontenti
      </h2>
      <SiteContentForm initial={initial} />
    </div>
  );
}
