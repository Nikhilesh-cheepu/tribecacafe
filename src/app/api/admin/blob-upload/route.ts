import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/admin";

/** Client → Blob direct upload (no 4.5MB serverless body limit). Admin only. */
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const { userId } = await auth();
        if (!userId) throw new Error("Login required");
        const user = await currentUser();
        if (!user || !isAdminUser(user)) throw new Error("Admin only");

        const isCover = pathname.startsWith("site/cover/");
        return {
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "video/mp4",
            "video/webm",
            "video/quicktime",
            "video/x-m4v",
          ],
          // Hero cover: no practical size cap (Blob supports large multipart).
          // Gallery keeps a generous cap so abuse is limited.
          ...(isCover ? {} : { maximumSizeInBytes: 80 * 1024 * 1024 }),
          addRandomSuffix: true,
          allowOverwrite: false,
          tokenPayload: JSON.stringify({ userId, pathname }),
        };
      },
      onUploadCompleted: async () => {
        /* URL is returned to the client; CMS save happens in admin UI */
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (e) {
    console.error("[admin/blob-upload]", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Upload failed" },
      { status: 400 },
    );
  }
}
