import { describe, expect, it } from "vitest";
import { accentInk } from "@/lib/contrast";
import { clientEnvSchema, parseEnv, serverEnvSchema } from "@/lib/env.schema";

const validServer = {
  EVENT_ID: "anna-ben-2027",
  EVENT_CODE: "rose-garden-42",
  PHOTO_LIMIT: "5",
  WINNER_LIMIT: "10",
  PHOTO_STORE: "fake",
  NEXT_PUBLIC_USE_EMULATORS: "true",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-d-wedding",
};

const validClient = {
  NEXT_PUBLIC_FIREBASE_API_KEY: "k",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "d",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "p",
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "b",
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "1",
  NEXT_PUBLIC_FIREBASE_APP_ID: "a",
  NEXT_PUBLIC_USE_EMULATORS: "false",
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: "c",
  NEXT_PUBLIC_COUPLE_NAMES: "Anna & Ben",
  NEXT_PUBLIC_EVENT_DATE: "14 June 2027",
  NEXT_PUBLIC_ACCENT_COLOR: "#8a6a4f",
};

describe("server env", () => {
  it("accepts a valid config and coerces numbers", () => {
    const env = parseEnv(serverEnvSchema, validServer);
    expect(env.PHOTO_LIMIT).toBe(5);
    expect(env.NEXT_PUBLIC_USE_EMULATORS).toBe(true);
  });

  it("rejects a missing variable with a clear message", () => {
    const rest: Record<string, string> = { ...validServer };
    delete rest.EVENT_CODE;
    expect(() => parseEnv(serverEnvSchema, rest)).toThrow(/EVENT_CODE/);
  });

  it("rejects an out-of-range limit", () => {
    expect(() => parseEnv(serverEnvSchema, { ...validServer, PHOTO_LIMIT: "0" })).toThrow(
      /PHOTO_LIMIT/,
    );
    expect(() =>
      parseEnv(serverEnvSchema, { ...validServer, WINNER_LIMIT: "51" }),
    ).toThrow(/WINNER_LIMIT/);
  });

  it("requires a service account outside the emulators", () => {
    const raw = { ...validServer, NEXT_PUBLIC_USE_EMULATORS: "false" };
    expect(() => parseEnv(serverEnvSchema, raw)).toThrow(/FIREBASE_SERVICE_ACCOUNT_KEY/);
  });

  it("requires Cloudinary keys when PHOTO_STORE=cloudinary", () => {
    expect(() =>
      parseEnv(serverEnvSchema, { ...validServer, PHOTO_STORE: "cloudinary" }),
    ).toThrow(/CLOUDINARY_API_SECRET/);
  });
});

describe("client env", () => {
  it("accepts a valid config", () => {
    expect(parseEnv(clientEnvSchema, validClient).NEXT_PUBLIC_USE_EMULATORS).toBe(false);
  });

  it("rejects a bad accent colour", () => {
    expect(() =>
      parseEnv(clientEnvSchema, { ...validClient, NEXT_PUBLIC_ACCENT_COLOR: "brown" }),
    ).toThrow(/ACCENT/);
  });
});

describe("accentInk", () => {
  it("uses white on dark accents and ink on light ones", () => {
    expect(accentInk("#8a6a4f")).toBe("#ffffff");
    expect(accentInk("#f5d98b")).toBe("#2b2622");
  });
});
