import { put, del, list, type PutBlobResult } from "@vercel/blob";

type MediaBody = Parameters<typeof put>[1];

/** All cafe media (flyers, hero video, ticket art) goes to Vercel Blob. */
export async function uploadMedia(
  path: string,
  body: MediaBody,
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
