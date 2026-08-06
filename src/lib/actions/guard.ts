import "server-only";
import { auth } from "@/lib/auth";
import type { Role } from "@/generated/prisma/enums";

export async function requireUser(role: Role) {
  const session = await auth();
  const user = session?.user;
  if (!user || user.role !== role) {
    throw new Error("Forbidden");
  }
  if (!user.isApproved && role !== "DIRECTOR") {
    throw new Error("Not approved");
  }
  return user;
}
