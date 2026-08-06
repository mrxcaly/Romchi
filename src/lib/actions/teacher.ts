"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/actions/guard";

export async function markArrivedAction(visitRequestId: string) {
  const teacher = await requireUser("TEACHER");

  const request = await prisma.visitRequest.findUniqueOrThrow({
    where: { id: visitRequestId },
  });
  if (request.teacherId !== teacher.id) {
    throw new Error("Bu so'rov sizga tegishli emas");
  }
  if (request.status !== "PENDING") {
    return;
  }

  await prisma.visitRequest.update({
    where: { id: visitRequestId },
    data: { status: "ARRIVED", arrivedAt: new Date() },
  });

  revalidatePath("/teacher");
  revalidatePath("/director");
}

export async function cancelVisitRequestAction(visitRequestId: string) {
  const teacher = await requireUser("TEACHER");

  const request = await prisma.visitRequest.findUniqueOrThrow({
    where: { id: visitRequestId },
  });
  if (request.teacherId !== teacher.id) {
    throw new Error("Bu so'rov sizga tegishli emas");
  }
  if (request.status !== "PENDING") {
    return;
  }

  await prisma.visitRequest.update({
    where: { id: visitRequestId },
    data: { status: "CANCELLED" },
  });

  revalidatePath("/teacher");
}
