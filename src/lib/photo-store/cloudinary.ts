import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { env } from "@/lib/env";
import type { PhotoStore } from "./types";

export function createCloudinaryStore(): PhotoStore {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return {
    upload: ({ buffer }) =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `d-wedding/${env.EVENT_ID}`,
            tags: [env.EVENT_ID],
            resource_type: "image",
          },
          (error, result) => {
            if (error || !result)
              return reject(error ?? new Error("Cloudinary returned no result"));
            resolve({
              publicId: result.public_id,
              url: result.secure_url,
              width: result.width,
              height: result.height,
              bytes: result.bytes,
            });
          },
        );
        stream.end(buffer);
      }),
    destroy: async (publicId) => {
      await cloudinary.uploader.destroy(publicId, {
        invalidate: true,
        resource_type: "image",
      });
    },
  };
}
