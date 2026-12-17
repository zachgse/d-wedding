import type { PreparedImage } from "./image-prep";

export class UploadError extends Error {}

export function uploadPhotoRequest(
  image: PreparedImage,
  onProgress: (fraction: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", new File([image.blob], "photo.jpg", { type: "image/jpeg" }));
    form.append("width", String(image.width));
    form.append("height", String(image.height));

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/photos");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total);
    };
    xhr.onerror = () => reject(new UploadError("Connection lost. Tap retry."));
    xhr.ontimeout = () => reject(new UploadError("Timed out. Tap retry."));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let message = "Upload failed. Tap retry.";
      try {
        message = (JSON.parse(xhr.responseText) as { error?: string }).error ?? message;
      } catch {}
      reject(new UploadError(message));
    };
    xhr.send(form);
  });
}
