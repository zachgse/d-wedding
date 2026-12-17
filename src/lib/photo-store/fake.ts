import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/lib/env";
import type { PhotoStore } from "./types";

export const FAKE_DIR = path.join(process.cwd(), ".fake-photos");

export function fakeFilePath(id: string): string {
  return path.join(FAKE_DIR, `${id}.jpg`);
}

export function createFakeStore(): PhotoStore {
  return {
    upload: async ({ buffer, width, height }) => {
      const id = randomUUID();
      await mkdir(FAKE_DIR, { recursive: true });
      await writeFile(fakeFilePath(id), buffer);
      return {
        publicId: `fake/${env.EVENT_ID}/${id}`,
        url: `/api/fake-photo/${id}`,
        width,
        height,
        bytes: buffer.byteLength,
      };
    },
    destroy: async (publicId) => {
      const id = publicId.split("/").pop();
      if (id) await rm(fakeFilePath(id), { force: true });
    },
  };
}
