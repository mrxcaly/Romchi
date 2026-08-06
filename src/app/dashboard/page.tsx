import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function DashboardRouter() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const { role, isApproved } = session.user;

  if (!isApproved && role !== "DIRECTOR") {
    redirect("/pending");
  }

  if (role === "STUDENT") redirect("/student");
  if (role === "TEACHER") redirect("/teacher");
  redirect("/director");
}
