import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

export function isObjectStorageConfigured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_ENDPOINT_URL_S3
  );
}

export async function uploadProductAsset(
  key: string,
  buffer: Buffer,
  contentType: string
): Promise<{ url: string; storage: "neon-object-storage" | "inline-data-url" }> {
  if (isObjectStorageConfigured()) {
    const bucket = process.env.NEON_STORAGE_BUCKET || "public-assets";
    const files = new Files({ adapter: neon({ bucket }) });
    await files.upload(key, buffer, { contentType });

    const endpoint = process.env.AWS_ENDPOINT_URL_S3!.replace(/\/$/, "");
    return {
      url: `${endpoint}/${bucket}/${key}`,
      storage: "neon-object-storage",
    };
  }

  // Fallback when Object Storage env vars are not yet pulled
  const base64 = buffer.toString("base64");
  return {
    url: `data:${contentType};base64,${base64}`,
    storage: "inline-data-url",
  };
}
