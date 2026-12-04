import { NextResponse, type NextRequest } from "next/server";
import { safeCallbackPath } from "@/lib/auth/redirects";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const hasError = searchParams.has("error");
  const hasOtpExpired =
    searchParams.has("otp_expired") ||
    searchParams.get("error_code") === "otp_expired";
  const next = safeCallbackPath(searchParams.get("next"));

  if (!code || hasError || hasOtpExpired) {
    return NextResponse.redirect(new URL("/admin/login?error=link", origin));
  }

  const supabase = await createClient();
  const { error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    return NextResponse.redirect(new URL("/admin/login?error=link", origin));
  }

  return NextResponse.redirect(new URL(next, origin));
}
