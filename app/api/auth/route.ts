import { NextResponse } from "next/server";
import { rateLimit, getClientId } from "@/lib/rateLimit";
import { safeCompare, authError } from "@/lib/security";
import { logger } from "@/lib/logger";

const PASSWORD = process.env.SITE_PASSWORD!;

// 10 attempts / 15 min per client — enough for typos, stops brute force.
const AUTH_LIMIT = { limit: 10, windowMs: 15 * 60 * 1000 };

export async function POST(request: Request) {
  // Rate-limit before any work.
  const rl = rateLimit(getClientId(request), AUTH_LIMIT);
  if (!rl.success) {
    return authError("محاولات كتير. جرب بعد شوية.", 429, {
      "Retry-After": String(rl.retryAfter ?? 60),
    });
  }

  let password = "";
  try {
    const body = await request.json();
    password = typeof body?.password === "string" ? body.password : "";
  } catch {
    return authError("الطلب غير صالح", 400);
  }

  if (!PASSWORD) {
    logger.error("auth", "SITE_PASSWORD env var missing");
    return authError("خطأ في إعدادات السيرفر", 500);
  }

  if (safeCompare(password, PASSWORD)) {
    const response = NextResponse.json({ success: true });
    response.cookies.set("waaha_auth", "authenticated_v2", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });
    return response;
  }

  return authError("كلمة المرور غير صحيحة", 401);
}
