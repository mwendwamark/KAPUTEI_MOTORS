"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getEnv } from "@/lib/env";
import { safePostLoginPath } from "@/lib/auth/redirects";
import { createClient } from "@/lib/supabase/server";

const INVALID_CREDENTIALS = "Invalid email or password.";

const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(128),
});

const forgotPasswordSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email()
  .max(254);

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(12, "Password must be at least 12 characters.")
      .max(128, "Password must be at most 128 characters."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type SignInState = {
  error: string | null;
  email: string;
  next: string;
};

export type ForgotPasswordState = {
  message: string | null;
  email: string;
};

export type ResetPasswordState = {
  error: string | null;
};

export async function signInAction(
  _previousState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = safePostLoginPath(formData.get("next"));

  const parsed = signInSchema.safeParse({ email, password });

  if (!parsed.success) {
    return { error: INVALID_CREDENTIALS, email, next };
  }

  const supabase = await createClient();
  const signInResult = await supabase.auth
    .signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    })
    .catch(() => null);

  if (!signInResult || signInResult.error || !signInResult.data.user) {
    return { error: INVALID_CREDENTIALS, email, next };
  }

  let adminResult = null;

  try {
    adminResult = await supabase.rpc("is_admin");
  } catch {
    adminResult = null;
  }

  if (!adminResult || adminResult.error || adminResult.data !== true) {
    await supabase.auth.signOut().catch(() => null);
    return { error: INVALID_CREDENTIALS, email, next };
  }

  redirect(next);
}

export async function forgotPasswordAction(
  _previousState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const email = String(formData.get("email") ?? "");
  const parsed = forgotPasswordSchema.safeParse(email);

  if (parsed.success) {
    try {
      const { NEXT_PUBLIC_SITE_URL } = getEnv();
      const callbackUrl = new URL("/auth/callback", NEXT_PUBLIC_SITE_URL);
      callbackUrl.searchParams.set("next", "/admin/reset-password");

      const supabase = await createClient();
      await supabase.auth.resetPasswordForEmail(parsed.data, {
        redirectTo: callbackUrl.toString(),
      });
    } catch {
      // Always show the same message so account existence is never revealed.
    }
  }

  return {
    message: "If that email belongs to an admin, a reset link is on its way.",
    email,
  };
}

export async function resetPasswordAction(
  _previousState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const parsed = resetPasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Check your new password and try again.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login?error=link");
  }

  const updateResult = await supabase.auth
    .updateUser({
      password: parsed.data.password,
    })
    .catch(() => null);

  if (!updateResult || updateResult.error) {
    return {
      error: "We could not update your password. Request a new reset link.",
    };
  }

  redirect("/admin");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut().catch(() => null);
  redirect("/admin/login");
}
