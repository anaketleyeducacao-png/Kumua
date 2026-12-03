import { NextRequest, NextResponse } from "next/server";
import { proteger } from "./lib/acesso";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    return NextResponse.next();
  }

  const bloqueio = proteger(request);

  if (bloqueio) return bloqueio;

  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
