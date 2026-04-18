import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export interface StorageAdapter {
  put(buffer: Buffer, filename: string, contentType: string): Promise<{ url: string }>;
}

const LocalFsAdapter: StorageAdapter = {
  async put(buffer, filename) {
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    const safe = filename.replace(/[^a-z0-9._-]/gi, "_");
    const unique = `${Date.now()}-${safe}`;
    await writeFile(path.join(dir, unique), buffer);
    return { url: `/uploads/${unique}` };
  },
};

const S3Adapter: StorageAdapter = {
  async put() {
    // Stub. Wire AWS SDK here when STORAGE_DRIVER=s3 and S3_* env vars are set.
    throw new Error("S3 adapter not implemented in this slice — see src/lib/storage.ts");
  },
};

export function getStorage(): StorageAdapter {
  return process.env.STORAGE_DRIVER === "s3" ? S3Adapter : LocalFsAdapter;
}
