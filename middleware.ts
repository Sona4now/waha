import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * The front page is the Egypt journey (public/rehla/index.html) for Arabic
 * visitors and anyone who has not picked a language yet. Visitors who chose
 * English keep the existing cinematic intro until the journey has an
 * English version.
 */
export function middleware(request: NextRequest) {
  if (
    request.nextUrl.pathname === "/" &&
    request.cookies.get("waaha_locale")?.value !== "en"
  ) {
    return NextResponse.rewrite(new URL("/rehla/index.html", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
