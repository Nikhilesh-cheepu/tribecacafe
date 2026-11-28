import { put, del, list, type PutBlobResult } from "@vercel/blob";

/** All cafe media (flyers, hero video, ticket art) goes to Vercel Blob. */
export async function uploadMedia(
  path: string,
  body: BodyInit,
  contentType?: string,
): Promise<PutBlobResult> {
  return put(path, body, {
    access: "public",
    contentType,
    addRandomSuffix: false,
  });
}

export async function listMedia(prefix: string) {
  return list({ prefix });
}

export async function deleteMedia(url: string) {
  await del(url);
}
