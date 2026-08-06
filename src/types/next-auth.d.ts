import type { DefaultSession } from "@auth/core/types";
import type { Role } from "@/generated/prisma/enums";

declare module "@auth/core/types" {
  interface User {
    role: Role;
    isApproved: boolean;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
      isApproved: boolean;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    role: Role;
    isApproved: boolean;
  }
}
