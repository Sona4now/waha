import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * The front page is the Egypt journey: public/rehla/en/index.html for
 * visitors who chose English, public/rehla/index.html (Arabic) for
 * everyone else.
 */
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    const en = request.cookies.get("waaha_locale")?.value === "en";
    return NextResponse.rewrite(
      new URL(en ? "/rehla/en/index.html" : "/rehla/index.html", request.url),
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
