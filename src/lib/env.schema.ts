import { z } from "zod";

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "must be a hex colour like #8a6a4f");
const boolString = z.enum(["true", "false"]).transform((v) => v === "true");
const limit = z.coerce.number().int().min(1).max(50);

const serviceAccount = z
  .string()
  .transform((raw, ctx) => {
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      ctx.addIssue({ code: "custom", message: "must be valid JSON" });
      return z.NEVER;
    }
  })
  .pipe(
    z.object({
      project_id: z.string().min(1),
      client_email: z.string().min(1),
      private_key: z.string().min(1),
    }),
  );

export const clientEnvSchema = z.object({
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().min(1),
  NEXT_PUBLIC_USE_EMULATORS: boolString,
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().min(1),
  NEXT_PUBLIC_COUPLE_NAMES: z.string().min(1),
  NEXT_PUBLIC_EVENT_DATE: z.string().min(1),
  NEXT_PUBLIC_ACCENT_COLOR: hexColor,
});

export const serverEnvSchema = z
  .object({
    EVENT_ID: z
      .string()
      .regex(/^[a-z0-9-]+$/, "lowercase letters, digits and dashes only"),
    EVENT_CODE: z.string().min(4),
    PHOTO_LIMIT: limit,
    WINNER_LIMIT: limit,
    PHOTO_STORE: z.enum(["cloudinary", "fake"]),
    NEXT_PUBLIC_USE_EMULATORS: boolString,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().min(1),
    FIREBASE_SERVICE_ACCOUNT_KEY: serviceAccount.optional(),
    CLOUDINARY_CLOUD_NAME: z.string().optional(),
    CLOUDINARY_API_KEY: z.string().optional(),
    CLOUDINARY_API_SECRET: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (!env.NEXT_PUBLIC_USE_EMULATORS && !env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      ctx.addIssue({
        code: "custom",
        path: ["FIREBASE_SERVICE_ACCOUNT_KEY"],
        message: "required unless NEXT_PUBLIC_USE_EMULATORS is true",
      });
    }
    if (env.PHOTO_STORE === "cloudinary") {
      for (const key of [
        "CLOUDINARY_CLOUD_NAME",
        "CLOUDINARY_API_KEY",
        "CLOUDINARY_API_SECRET",
      ] as const) {
        if (!env[key]) {
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: "required when PHOTO_STORE=cloudinary",
          });
        }
      }
    }
  });

export const seedEnvSchema = z.object({
  ADMIN_USERNAME: z.string().min(3),
  ADMIN_PASSWORD: z.string().min(8),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function formatEnvError(error: z.ZodError): string {
  const lines = error.issues.map(
    (i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`,
  );
  return `Invalid environment variables:\n${lines.join("\n")}`;
}

export function parseEnv<T extends z.ZodType>(schema: T, raw: unknown): z.infer<T> {
  const result = schema.safeParse(raw);
  if (!result.success) throw new Error(formatEnvError(result.error));
  return result.data;
}
