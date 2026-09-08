import { NextResponse } from "next/server";
import type { ApiErrorResponse, ApiSuccessResponse, PaginationMeta } from "@/types/api";

export function ok<T>(data: T, meta?: PaginationMeta, status = 200) {
  const body: ApiSuccessResponse<T> = meta
    ? { success: true, data, meta }
    : { success: true, data };
  return NextResponse.json(body, { status });
}

export function fail(code: string, message: string, status: number, details?: unknown) {
  const body: ApiErrorResponse = {
    success: false,
    error: details === undefined ? { code, message } : { code, message, details },
  };
  return NextResponse.json(body, { status });
}

export function notImplemented(feature: string) {
  return fail("NOT_IMPLEMENTED", `${feature} is not implemented yet.`, 501);
}
