import "server-only";
import { AwsClient } from "aws4fetch";
import { env } from "./env";

export const isStorageReady = () => {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = env();
  return Boolean(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET);
};

/** One signed request to the private R2 bucket. Keys are made by us, never by visitors. */
async function request(method: "PUT" | "GET" | "DELETE", key: string, body?: Uint8Array<ArrayBuffer>) {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = env();
  const client = new AwsClient({
    accessKeyId: R2_ACCESS_KEY_ID!,
    secretAccessKey: R2_SECRET_ACCESS_KEY!,
    service: "s3",
    region: "auto",
    retries: 2,
  });
  const response = await client.fetch(
    `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/${key}`,
    {
      method,
      body,
      headers: body ? { "Content-Type": "image/webp" } : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    },
  );
  if (!response.ok) throw new Error(`R2 ${method} failed (${response.status})`);
  return response;
}

export const putFile = (key: string, body: Uint8Array<ArrayBuffer>) => request("PUT", key, body);
export const getFile = (key: string) => request("GET", key);
export const deleteFile = (key: string) => request("DELETE", key);
