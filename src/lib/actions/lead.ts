"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";

const leadSchema = z.object({
  name: z.string().trim().min(2, "Ismingizni to'liq kiriting"),
  phone: z.string().trim().min(7, "Telefon raqamni to'g'ri kiriting"),
  message: z.string().trim().optional(),
});

export type FormState = { error?: string; success?: boolean } | undefined;

export async function createLeadAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = leadSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    message: formData.get("message") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ma'lumotlarni to'g'ri kiriting" };
  }

  await prisma.lead.create({
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      message: parsed.data.message,
    },
  });

  return { success: true };
}
