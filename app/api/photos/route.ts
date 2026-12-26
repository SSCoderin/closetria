import { maxPhotoBytes, maxPhotosPerPerson } from "@/lib/photos";
import { problem, userRoute } from "@/lib/server/api";
import { allowAttempt } from "@/lib/server/guard";
import { addPhoto, cleanPhoto } from "@/lib/server/photos";
import { isStorageReady } from "@/lib/server/storage";

/** Saves one photo. The request body is the image file itself. */
export const POST = userRoute(
  "This photo didn’t upload. Please try again.",
  async (user, request) => {
    if (!isStorageReady()) return problem(503, "Photo storage isn’t set up yet.");
    if (!(await allowAttempt(`photos:${user.id}`, 200, 60))) {
      return problem(429, "That’s a lot of photos. Please try again later.");
    }

    // The header can be missing or wrong, so the real size is checked too.
    const claimedBytes = Number(request.headers.get("content-length"));
    const upload =
      claimedBytes > maxPhotoBytes ? null : new Uint8Array(await request.arrayBuffer());
    if (!upload || upload.byteLength > maxPhotoBytes) {
      return problem(413, "This photo is over 10 MB.");
    }

    const photo = await cleanPhoto(upload);
    if (!photo) return problem(415, "Use a JPEG, PNG or WebP photo.");

    const id = await addPhoto(user.id, photo);
    if (!id) return problem(409, `You can keep up to ${maxPhotosPerPerson} photos.`);
    return Response.json({ id }, { status: 201 });
  },
);
