import "server-only";
import type { NextRequest } from "next/server";
import { getCurrentUser, type CurrentUser } from "./auth";
import { env } from "./env";
import { logError } from "./log";

export const problem = (status: number, message: string) =>
  Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });

/**
 * Wraps a route handler that needs a signed-in person. Refuses changes sent
 * from other websites (server actions check that by themselves), and turns
 * unexpected errors into `failure` without leaking details.
 */
export function userRoute<Context>(
  failure: string,
  handler: (user: CurrentUser, request: NextRequest, context: Context) => Promise<Response>,
) {
  return async (request: NextRequest, context: Context) => {
    if (request.method !== "GET" && request.headers.get("origin") !== env().APP_URL) {
      return problem(403, "This request isn’t allowed.");
    }
    try {
      const user = await getCurrentUser();
      if (!user) return problem(401, "Please sign in again.");
      return await handler(user, request, context);
    } catch (error) {
      logError(`${request.method} ${request.nextUrl.pathname} failed`, error);
      return problem(500, failure);
    }
  };
}
