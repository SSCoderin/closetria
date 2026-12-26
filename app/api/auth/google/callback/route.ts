import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { firstStep } from "@/lib/onboarding";
import { startSession } from "@/lib/server/auth";
import { googleCookie, writeGoogleCookie } from "@/lib/server/cookies";
import { googleProfile, isGoogleReady } from "@/lib/server/google";
import { allowAttempt, clientIp, logEvent } from "@/lib/server/guard";
import { logError } from "@/lib/server/log";
import { verifyToken } from "@/lib/server/tokens";
import { signInWithGoogleProfile } from "@/lib/server/users";
import { safePath } from "@/lib/validation";

const rememberedSchema = z.object({
  state: z.string(),
  nonce: z.string(),
  verifier: z.string(),
  next: z.string(),
});

export async function GET(request: NextRequest) {
  const store = await cookies();
  const saved = store.get(googleCookie())?.value;
  writeGoogleCookie(store, "", 0); // works once

  const query = request.nextUrl.searchParams;
  if (query.get("error") === "access_denied") redirect("/sign-in");

  const remembered = rememberedSchema.safeParse(
    saved ? await verifyToken(saved, "google") : null,
  );
  const code = query.get("code");
  if (
    !isGoogleReady() ||
    !code ||
    !remembered.success ||
    remembered.data.state !== query.get("state")
  ) {
    redirect("/sign-in?error=google");
  }

  let destination: string;
  try {
    const ip = await clientIp();
    if (!(await allowAttempt(`google:${ip}`, 50, 15))) throw new Error("Too many attempts");
    const { nonce, verifier, next } = remembered.data;
    const { userId, isNew } = await signInWithGoogleProfile(
      await googleProfile(code, verifier, nonce),
    );
    await startSession(userId);
    await logEvent(isNew ? "google_sign_up" : "google_sign_in", userId, ip);
    destination = safePath(next, isNew ? firstStep : "/account");
  } catch (error) {
    logError("Google sign-in failed", error);
    destination = "/sign-in?error=google";
  }
  redirect(destination);
}
