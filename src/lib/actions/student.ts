"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/actions/guard";

const visitRequestSchema = z.object({
  teacherId: z.string().min(1),
  levelId: z.string().min(1),
});

export type FormState = { error?: string } | undefined;

export async function createVisitRequestAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const student = await requireUser("STUDENT");

  const parsed = visitRequestSchema.safeParse({
    teacherId: formData.get("teacherId"),
    levelId: formData.get("levelId"),
  });
  if (!parsed.success) {
    return { error: "Support teacher va darajani tanlang" };
  }

  const teacher = await prisma.user.findUnique({ where: { id: parsed.data.teacherId } });
  if (!teacher || teacher.role !== "TEACHER" || !teacher.isApproved || !teacher.isActive) {
    return { error: "Tanlangan support teacher mavjud emas" };
  }

  await prisma.visitRequest.create({
    data: {
      studentId: student.id,
      teacherId: parsed.data.teacherId,
      levelId: parsed.data.levelId,
      status: "PENDING",
    },
  });

  revalidatePath("/student");
}
