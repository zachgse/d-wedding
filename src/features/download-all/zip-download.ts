import { downloadZip } from "client-zip";
import type { BlindPhoto } from "@/lib/types";

type SaveHandle = {
  createWritable(): Promise<WritableStream<Uint8Array> & { abort(): Promise<void> }>;
};
type SavePicker = (options: {
  suggestedName: string;
  types: { description: string; accept: Record<string, string[]> }[];
}) => Promise<SaveHandle>;

export function canSaveToDisk(): boolean {
  return typeof window !== "undefined" && "showSaveFilePicker" in window;
}

function extensionOf(url: string): string {
  const match = /\.(jpe?g|webp|png)(?:\?|$)/i.exec(url);
  return match ? match[1].toLowerCase() : "jpg";
}

export async function saveZip(
  photos: BlindPhoto[],
  onProgress: (done: number) => void,
): Promise<void> {
  const picker = (window as unknown as { showSaveFilePicker: SavePicker })
    .showSaveFilePicker;
  const handle = await picker({
    suggestedName: "wedding-photos.zip",
    types: [{ description: "ZIP archive", accept: { "application/zip": [".zip"] } }],
  });
  const writable = await handle.createWritable();
  const pad = String(photos.length).length;

  async function* entries() {
    for (const [i, photo] of photos.entries()) {
      const res = await fetch(photo.url);
      if (!res.ok) throw new Error(`Photo ${i + 1} could not be fetched (${res.status})`);
      yield {
        name: `photo-${String(i + 1).padStart(pad, "0")}.${extensionOf(photo.url)}`,
        lastModified: new Date(photo.createdAt),
        input: res,
      };
      onProgress(i + 1);
    }
  }

  try {
    await downloadZip(entries()).body?.pipeTo(writable);
  } catch (error) {
    await writable.abort().catch(() => undefined);
    throw error;
  }
}
