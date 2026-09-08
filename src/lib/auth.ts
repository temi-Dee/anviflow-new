import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { Role, SessionUser } from "@/types";
import { authenticate } from "@/server/services/auth.service";
import { loginSchema } from "@/lib/validations/auth";
import { authConfig } from "@/lib/auth.config";

declare module "next-auth" {
  interface User {
    firstName: string;
    lastName: string;
    roles: Role[];
  }

  interface Session {
    user: SessionUser;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        try {
          const user = await authenticate(parsed.data.email, parsed.data.password);
          return {
            id: user.id,
            email: user.email,
            name: `${user.firstName} ${user.lastName}`,
            firstName: user.firstName,
            lastName: user.lastName,
            roles: user.roles,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
});

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  return session?.user ?? null;
}
