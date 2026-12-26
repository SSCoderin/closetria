import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { writeGoogleCookie } from "@/lib/server/cookies";
import { googleSignInUrl, isGoogleReady } from "@/lib/server/google";
import { randomToken, signToken } from "@/lib/server/tokens";
import { safePath } from "@/lib/validation";

const tenMinutes = 10 * 60;

/** Sends the visitor to Google, remembering what the reply must match. */
export async function GET(request: NextRequest) {
  if (!isGoogleReady()) redirect("/sign-in?error=google-setup");

  const state = randomToken();
  const nonce = randomToken();
  const verifier = randomToken();
  const next = safePath(request.nextUrl.searchParams.get("next"), "");

  writeGoogleCookie(
    await cookies(),
    await signToken({ state, nonce, verifier, next }, "google", tenMinutes),
    tenMinutes,
  );
  redirect(googleSignInUrl(state, nonce, verifier).toString());
}
