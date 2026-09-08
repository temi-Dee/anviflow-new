"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";
import { authenticate } from "@/server/services/auth.service";
import { AppError } from "@/lib/errors";
import { loginSchema } from "@/lib/validations/auth";

export type AuthFormState = { error: string } | null;

function safeCallbackPath(value: FormDataEntryValue | null) {
  const callbackUrl = String(value || "/");
  return callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/";
}

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid work email and password." };
  }

  try {
    await authenticate(parsed.data.email, parsed.data.password);
  } catch (error) {
    if (error instanceof AppError) {
      return { error: error.message };
    }
    return { error: "Unable to sign in right now." };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: safeCallbackPath(formData.get("callbackUrl")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Unable to open your session. Try again." };
    }
    throw error;
  }

  return null;
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
