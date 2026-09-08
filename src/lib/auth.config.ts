import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/types";
import { SESSION } from "@/lib/constants";

type AppToken = {
  id?: string;
  email?: string | null;
  firstName?: string;
  lastName?: string;
  roles?: Role[];
};

export const authConfig = {
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: SESSION.idleMinutes * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      const appToken = token as AppToken;
      if (user) {
        const appUser = user as {
          id: string;
          email?: string | null;
          firstName?: string;
          lastName?: string;
          roles?: Role[];
        };
        appToken.id = appUser.id;
        appToken.email = appUser.email;
        appToken.firstName = appUser.firstName;
        appToken.lastName = appUser.lastName;
        appToken.roles = appUser.roles;
      }
      return appToken;
    },
    async session({ session, token }) {
      const appToken = token as AppToken;
      const firstName = appToken.firstName ?? "";
      const lastName = appToken.lastName ?? "";
      const user = session.user as { name?: string | null; email?: string | null } | undefined;
      session.user = {
        id: appToken.id ?? "",
        email: appToken.email ?? user?.email ?? "",
        firstName,
        lastName,
        isActive: true,
        roles: appToken.roles ?? [],
      };
      return session;
    },
  },
} satisfies NextAuthConfig;
