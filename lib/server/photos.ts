import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { maxPhotosPerPerson } from "@/lib/photos";
import { db } from "./db";
import { logError } from "./log";
import { deleteFile, getFile, putFile } from "./storage";

const longestSide = 2048;

/**
 * Rebuilds an upload as a fresh WebP, or returns null if it is not a photo.
 * Only pixels survive: location, camera details and anything hidden are gone.
 */
export async function cleanPhoto(upload: Uint8Array) {
  try {
    const image = sharp(upload, { limitInputPixels: 60_000_000, failOn: "error" });
    // Look at the file itself; the type the browser claims can be faked.
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format)) return null;

    const { data, info } = await image
      .rotate() // applies the camera's orientation before that data is dropped
      .resize(longestSide, longestSide, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .timeout({ seconds: 20 })
      .toBuffer({ resolveWithObject: true });
    return { data: new Uint8Array(data), width: info.width, height: info.height };
  } catch {
    return null;
  }
}

export async function listPhotos(userId: string) {
  const { rows } = await db().query<{ id: string }>(
    "select id from photos where user_id = $1 order by created_at, id",
    [userId],
  );
  return rows.map((row) => row.id);
}

/** Null when the person already has the most photos allowed. */
export async function addPhoto(
  userId: string,
  { data, width, height }: NonNullable<Awaited<ReturnType<typeof cleanPhoto>>>,
) {
  const count = await db().query("select 1 from photos where user_id = $1", [userId]);
  if ((count.rowCount ?? 0) >= maxPhotosPerPerson) return null;

  const id = randomUUID();
  const key = `users/${userId}/photos/${id}.webp`;
  await putFile(key, data);
  try {
    await db().query(
      `insert into photos (id, user_id, storage_key, width, height, bytes)
       values ($1, $2, $3, $4, $5, $6)`,
      [id, userId, key, width, height, data.byteLength],
    );
  } catch (error) {
    await deleteFile(key).catch((failure) => logError("Could not tidy up a photo", failure));
    throw error;
  }
  return id;
}

async function findKey(userId: string, id: string) {
  const { rows } = await db().query<{ storage_key: string }>(
    "select storage_key from photos where id = $1 and user_id = $2",
    [id, userId],
  );
  return rows[0]?.storage_key;
}

/** The image, or null unless this person owns it. */
export async function openPhoto(userId: string, id: string) {
  const key = await findKey(userId, id);
  return key ? getFile(key) : null;
}

export async function removePhoto(userId: string, id: string) {
  const key = await findKey(userId, id);
  if (!key) return false;
  await deleteFile(key);
  await db().query("delete from photos where id = $1 and user_id = $2", [id, userId]);
  return true;
}
