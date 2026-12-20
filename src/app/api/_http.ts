import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/lib/errors";

export function jsonOk(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonErr(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.publicMessage, code: error.code }, { status: error.status() });
  }
  if (error instanceof ZodError) {
    return NextResponse.json({ error: "Revisa los datos e inténtalo de nuevo.", code: "bad_request" }, { status: 400 });
  }
  return NextResponse.json({ error: "Algo salió mal.", code: "unavailable" }, { status: 503 });
}
