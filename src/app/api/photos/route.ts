import { NextResponse } from "next/server";
import { createUploadDeps } from "@/features/upload/photo-deps";
import { uploadPhoto } from "@/features/upload/photo-service";
import { requireGuestApi } from "@/lib/auth/session";
import { uploadMetaSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  const guest = await requireGuestApi();
  if (!guest)
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File))
    return NextResponse.json({ error: "No file." }, { status: 400 });

  const meta = uploadMetaSchema.safeParse({
    type: file.type,
    size: file.size,
    width: form?.get("width"),
    height: form?.get("height"),
  });
  if (!meta.success) {
    return NextResponse.json(
      { error: "Only JPEG or WebP photos up to 4 MB are accepted." },
      { status: 400 },
    );
  }

  const outcome = await uploadPhoto(createUploadDeps(guest.name), {
    buffer: Buffer.from(await file.arrayBuffer()),
    uid: guest.uid,
    contentType: meta.data.type,
    width: meta.data.width,
    height: meta.data.height,
  });
  if (!outcome.ok)
    return NextResponse.json({ error: outcome.error }, { status: outcome.status });
  return NextResponse.json({ id: outcome.id, ...outcome.stored });
}
