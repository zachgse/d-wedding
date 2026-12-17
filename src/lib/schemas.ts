import { z } from "zod";

export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/webp"] as const;
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export const fullNameSchema = z
  .string()
  .trim()
  .min(1, "Enter your full name")
  .max(50, "At most 50 characters");

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(USERNAME_PATTERN, "3–20 characters: letters, numbers and underscore");

export const passwordSchema = z.string().min(6, "At least 6 characters").max(128);

export const signUpSchema = z.object({
  name: fullNameSchema,
  username: usernameSchema,
  password: passwordSchema,
  code: z.string().trim().min(1, "Enter the event code"),
});

export const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1, "Enter your password"),
});

export const adminLoginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1, "Enter the username"),
  password: z.string().min(1, "Enter the password"),
});

export const setPasswordSchema = z.object({
  uid: z.string().min(1),
  password: passwordSchema,
});

export const idSchema = z
  .string()
  .min(1)
  .max(128)
  .regex(/^[A-Za-z0-9_-]+$/);
export const idListSchema = z.array(idSchema).max(50);

export const uploadMetaSchema = z.object({
  type: z.enum(ALLOWED_IMAGE_TYPES),
  size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
  width: z.coerce.number().int().min(1).max(10000),
  height: z.coerce.number().int().min(1).max(10000),
});

export const settingsPatchSchema = z
  .object({
    postingEnabled: z.boolean().optional(),
    signupEnabled: z.boolean().optional(),
  })
  .refine(
    (v) => v.postingEnabled !== undefined || v.signupEnabled !== undefined,
    "Nothing to update",
  );

export const sessionRequestSchema = z.object({ idToken: z.string().min(10) });

export const revealItemSchema = z.object({
  rank: z.number().int().min(1),
  publicId: z.string(),
  url: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  name: z.string(),
});

export const revealDocSchema = z.object({
  status: z.enum(["waiting", "revealing", "done"]),
  total: z.number().int().min(0),
  items: z.array(revealItemSchema),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UploadMeta = z.infer<typeof uploadMetaSchema>;
