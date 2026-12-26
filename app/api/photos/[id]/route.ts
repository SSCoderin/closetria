import { z } from "zod";
import { problem, userRoute } from "@/lib/server/api";
import { openPhoto, removePhoto } from "@/lib/server/photos";

type Context = RouteContext<"/api/photos/[id]">;

/* Someone else's photo and a missing photo get the same answer. */
const notFound = () => problem(404, "Photo not found.");

async function photoId({ params }: Context) {
  return z.uuid().safeParse((await params).id).data;
}

export const GET = userRoute<Context>("This photo didn’t load.", async (user, _request, context) => {
  const id = await photoId(context);
  const file = id && (await openPhoto(user.id, id));
  if (!file) return notFound();
  return new Response(file.body, {
    headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=300" },
  });
});

export const DELETE = userRoute<Context>(
  "This photo wasn’t removed. Please try again.",
  async (user, _request, context) => {
    const id = await photoId(context);
    return id && (await removePhoto(user.id, id))
      ? new Response(null, { status: 204 })
      : notFound();
  },
);
