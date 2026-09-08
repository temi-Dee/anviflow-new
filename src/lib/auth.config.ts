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

export const authConfig: NextAuthConfig = {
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

      // Credentials + JWT sessions are not AdapterUser-backed. Assign via cast so
      // production typecheck accepts our SessionUser shape alongside emailVerified.
      const sessionUser = {
        ...session.user,
        id: appToken.id ?? session.user.id,
        email: appToken.email ?? session.user.email,
        emailVerified: null,
        name: `${firstName} ${lastName}`.trim() || session.user.name || null,
        firstName,
        lastName,
        isActive: true,
        roles: appToken.roles ?? [],
      };
      session.user = sessionUser as typeof session.user;
      return session;
    },
  },
};
