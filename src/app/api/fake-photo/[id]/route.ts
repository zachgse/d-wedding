import { readFile } from "node:fs/promises";
import { env } from "@/lib/env";
import { fakeFilePath } from "@/lib/photo-store/fake";

export async function GET(_req: Request, ctx: RouteContext<"/api/fake-photo/[id]">) {
  if (env.PHOTO_STORE !== "fake") return new Response("Not found", { status: 404 });
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  try {
    const file = await readFile(fakeFilePath(id));
    return new Response(new Uint8Array(file), {
      headers: {
        "content-type": "image/jpeg",
        "cache-control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
