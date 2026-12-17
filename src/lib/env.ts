import "server-only";
import { parseEnv, serverEnvSchema } from "./env.schema";

export const env = parseEnv(serverEnvSchema, {
  EVENT_ID: process.env.EVENT_ID,
  EVENT_CODE: process.env.EVENT_CODE,
  PHOTO_LIMIT: process.env.PHOTO_LIMIT,
  WINNER_LIMIT: process.env.WINNER_LIMIT,
  PHOTO_STORE: process.env.PHOTO_STORE,
  NEXT_PUBLIC_USE_EMULATORS: process.env.NEXT_PUBLIC_USE_EMULATORS,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  FIREBASE_SERVICE_ACCOUNT_KEY: process.env.FIREBASE_SERVICE_ACCOUNT_KEY || undefined,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || undefined,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || undefined,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || undefined,
});
