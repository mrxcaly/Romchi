"use server";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/actions/guard";

async function logAudit(
  actorId: string,
  action: string,
  entity: string,
  entityId?: string,
  field?: string,
  oldValue?: string,
  newValue?: string
) {
  await prisma.auditLog.create({
    data: { actorId, action, entity, entityId, field, oldValue, newValue },
  });
}

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

const captionSchema = z.string().trim().max(200).optional();

export type FormState = { error?: string } | undefined;

export async function uploadGalleryImageAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const director = await requireUser("DIRECTOR");

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Rasm tanlang" };
  }
  if (file.size > MAX_SIZE_BYTES) {
    return { error: "Rasm hajmi 5 MB dan oshmasligi kerak" };
  }
  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    return { error: "Faqat JPG, PNG yoki WEBP formatidagi rasm qabul qilinadi" };
  }

  const captionParsed = captionSchema.safeParse(formData.get("caption") || undefined);
  const caption = captionParsed.success ? captionParsed.data : undefined;

  const uploadDir = path.join(process.cwd(), "public", "uploads", "gallery");
  await mkdir(uploadDir, { recursive: true });

  const fileName = `${randomUUID()}.${extension}`;
  const filePath = path.join(uploadDir, fileName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);

  const imagePath = `/uploads/gallery/${fileName}`;
  const image = await prisma.galleryImage.create({ data: { imagePath, caption } });
  await logAudit(director.id, "CREATE", "GalleryImage", image.id, "imagePath", undefined, imagePath);

  revalidatePath("/director/gallery");
  revalidatePath("/");
}

export async function deleteGalleryImageAction(imageId: string) {
  const director = await requireUser("DIRECTOR");
  const image = await prisma.galleryImage.delete({ where: { id: imageId } });

  const filePath = path.join(process.cwd(), "public", image.imagePath);
  await unlink(filePath).catch(() => {});

  await logAudit(director.id, "DELETE", "GalleryImage", imageId, "imagePath", image.imagePath, undefined);
  revalidatePath("/director/gallery");
  revalidatePath("/");
}
