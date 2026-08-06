import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { Role } from "@/generated/prisma/enums";

const roleHome: Record<Role, string> = {
  STUDENT: "/student",
  TEACHER: "/teacher",
  DIRECTOR: "/director",
};

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;

  if (!session?.user) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  const { role, isApproved } = session.user;

  if (!isApproved && role !== "DIRECTOR") {
    return NextResponse.redirect(new URL("/pending", nextUrl));
  }

  const home = roleHome[role];
  if (home && !nextUrl.pathname.startsWith(home)) {
    return NextResponse.redirect(new URL(home, nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/student/:path*", "/teacher/:path*", "/director/:path*"],
};
