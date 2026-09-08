import { ZodError } from "zod";
import { fail } from "@/lib/api-response";

export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function toErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return fail(error.code, error.message, error.status, error.details);
  }

  if (error instanceof ZodError) {
    return fail("VALIDATION_ERROR", "Invalid input.", 422, error.flatten());
  }

  if (typeof error === "object" && error && "code" in error && error.code === "P2002") {
    const meta = "meta" in error ? (error.meta as { target?: string[] } | undefined) : undefined;
    const target = meta?.target?.join(", ") ?? "field";
    return fail("VALIDATION_ERROR", `A record with this ${target} already exists.`, 409);
  }

  console.error(error);
  return fail("INTERNAL_ERROR", "An unexpected error occurred.", 500);
}

export async function parseJson(req: Request) {
  try {
    return await req.json();
  } catch {
    throw new AppError("VALIDATION_ERROR", "Invalid JSON body.", 400);
  }
}
