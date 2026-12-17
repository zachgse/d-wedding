import imageCompression from "browser-image-compression";

export type PreparedImage = { blob: Blob; width: number; height: number };

const MAX_EDGE = 2560;

function isHeic(file: File): boolean {
  return /^image\/hei[cf]$/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

async function readSize(blob: Blob): Promise<{ width: number; height: number }> {
  const bitmap = await createImageBitmap(blob);
  const size = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return size;
}

export async function prepareImage(file: File): Promise<PreparedImage> {
  let source: Blob = file;
  if (isHeic(file)) {
    const { default: heic2any } = await import("heic2any");
    const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
    source = Array.isArray(converted) ? converted[0] : converted;
  }
  const compressed = await imageCompression(
    new File([source], "photo.jpg", { type: source.type || "image/jpeg" }),
    {
      maxWidthOrHeight: MAX_EDGE,
      maxSizeMB: 2,
      fileType: "image/jpeg",
      initialQuality: 0.85,
      useWebWorker: true,
      exifOrientation: undefined,
    },
  );
  const { width, height } = await readSize(compressed);
  return { blob: compressed, width, height };
}
