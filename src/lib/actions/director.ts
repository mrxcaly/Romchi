"use server";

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

export async function approveUserAction(userId: string) {
  const director = await requireUser("DIRECTOR");
  const user = await prisma.user.update({
    where: { id: userId },
    data: { isApproved: true },
  });
  await logAudit(director.id, "APPROVE", "User", user.id, "isApproved", "false", "true");
  revalidatePath("/director/users");
  revalidatePath("/director");
}

export async function toggleActiveUserAction(userId: string) {
  const director = await requireUser("DIRECTOR");
  const target = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const user = await prisma.user.update({
    where: { id: userId },
    data: { isActive: !target.isActive },
  });
  await logAudit(
    director.id,
    "TOGGLE_ACTIVE",
    "User",
    user.id,
    "isActive",
    String(target.isActive),
    String(user.isActive)
  );
  revalidatePath("/director/users");
  revalidatePath("/director");
}

export async function deleteUserAction(userId: string) {
  const director = await requireUser("DIRECTOR");
  const target = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (target.role === "DIRECTOR") {
    throw new Error("Direktor akkountini o'chirib bo'lmaydi");
  }
  await prisma.user.delete({ where: { id: userId } });
  await logAudit(director.id, "DELETE", "User", userId, "email", target.email, undefined);
  revalidatePath("/director/users");
  revalidatePath("/director");
}

const directionSchema = z.object({ name: z.string().trim().min(2) });

export async function createDirectionAction(_prevState: unknown, formData: FormData) {
  const director = await requireUser("DIRECTOR");
  const parsed = directionSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { error: "Nom kamida 2 ta belgidan iborat bo'lishi kerak" };

  const existing = await prisma.direction.findUnique({ where: { name: parsed.data.name } });
  if (existing) return { error: "Bu nomdagi yo'nalish allaqachon mavjud" };

  const direction = await prisma.direction.create({ data: { name: parsed.data.name } });
  await logAudit(director.id, "CREATE", "Direction", direction.id, "name", undefined, direction.name);
  revalidatePath("/director/directions");
}

export async function deleteDirectionAction(directionId: string) {
  const director = await requireUser("DIRECTOR");
  const direction = await prisma.direction.delete({ where: { id: directionId } });
  await logAudit(director.id, "DELETE", "Direction", directionId, "name", direction.name, undefined);
  revalidatePath("/director/directions");
}

const levelSchema = z.object({
  name: z.string().trim().min(1),
  directionId: z.string().min(1),
});

export async function createLevelAction(_prevState: unknown, formData: FormData) {
  const director = await requireUser("DIRECTOR");
  const parsed = levelSchema.safeParse({
    name: formData.get("name"),
    directionId: formData.get("directionId"),
  });
  if (!parsed.success) return { error: "Ma'lumotlarni to'g'ri kiriting" };

  const existing = await prisma.level.findUnique({
    where: { directionId_name: { directionId: parsed.data.directionId, name: parsed.data.name } },
  });
  if (existing) return { error: "Bu nomdagi daraja shu yo'nalishda allaqachon mavjud" };

  const level = await prisma.level.create({ data: parsed.data });
  await logAudit(director.id, "CREATE", "Level", level.id, "name", undefined, level.name);
  revalidatePath("/director/directions");
}

export async function deleteLevelAction(levelId: string) {
  const director = await requireUser("DIRECTOR");
  const level = await prisma.level.delete({ where: { id: levelId } });
  await logAudit(director.id, "DELETE", "Level", levelId, "name", level.name, undefined);
  revalidatePath("/director/directions");
}

const siteContentSchema = z.object({
  heroTitle: z.string().trim().min(1),
  heroSubtitle: z.string().trim().min(1),
  aboutText: z.string().trim().min(1),
  address: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  mapUrl: z.string().trim().optional(),
});

export async function updateSiteContentAction(_prevState: unknown, formData: FormData) {
  const director = await requireUser("DIRECTOR");
  const parsed = siteContentSchema.safeParse({
    heroTitle: formData.get("heroTitle"),
    heroSubtitle: formData.get("heroSubtitle"),
    aboutText: formData.get("aboutText"),
    address: formData.get("address"),
    phone: formData.get("phone"),
    mapUrl: formData.get("mapUrl") || undefined,
  });
  if (!parsed.success) return { error: "Ma'lumotlarni to'g'ri kiriting" };

  const current = await prisma.siteContent.findUnique({ where: { id: "main" } });

  await prisma.siteContent.upsert({
    where: { id: "main" },
    update: parsed.data,
    create: { id: "main", ...parsed.data },
  });

  for (const key of Object.keys(parsed.data) as Array<keyof typeof parsed.data>) {
    const oldValue = current?.[key] ?? undefined;
    const newValue = parsed.data[key];
    if (oldValue !== newValue) {
      await logAudit(director.id, "UPDATE", "SiteContent", "main", key, oldValue ?? undefined, newValue ?? undefined);
    }
  }

  revalidatePath("/director/content");
  revalidatePath("/");
  return { success: true };
}

const leadStatusSchema = z.enum(["NEW", "CONTACTED", "CLOSED"]);

export async function updateLeadStatusAction(leadId: string, status: string) {
  const director = await requireUser("DIRECTOR");
  const parsedStatus = leadStatusSchema.parse(status);
  const lead = await prisma.lead.update({ where: { id: leadId }, data: { status: parsedStatus } });
  await logAudit(director.id, "UPDATE", "Lead", lead.id, "status", undefined, parsedStatus);
  revalidatePath("/director/leads");
}

const testimonialSchema = z.object({
  authorName: z.string().trim().min(2),
  text: z.string().trim().min(5),
});

export async function createTestimonialAction(_prevState: unknown, formData: FormData) {
  const director = await requireUser("DIRECTOR");
  const parsed = testimonialSchema.safeParse({
    authorName: formData.get("authorName"),
    text: formData.get("text"),
  });
  if (!parsed.success) return { error: "Ma'lumotlarni to'g'ri kiriting" };

  const testimonial = await prisma.testimonial.create({ data: parsed.data });
  await logAudit(director.id, "CREATE", "Testimonial", testimonial.id, "authorName", undefined, testimonial.authorName);
  revalidatePath("/director/testimonials");
  revalidatePath("/");
}

export async function deleteTestimonialAction(testimonialId: string) {
  const director = await requireUser("DIRECTOR");
  const testimonial = await prisma.testimonial.delete({ where: { id: testimonialId } });
  await logAudit(director.id, "DELETE", "Testimonial", testimonialId, "authorName", testimonial.authorName, undefined);
  revalidatePath("/director/testimonials");
  revalidatePath("/");
}
