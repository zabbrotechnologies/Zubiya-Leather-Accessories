import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";

export function isObjectStorageConfigured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_ENDPOINT_URL_S3
  );
}

function getS3Client(): S3Client {
  return new S3Client({
    forcePathStyle: true,
    region: process.env.AWS_REGION || "us-east-2",
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });
}

export function getStorageBucket(): string {
  return process.env.NEON_STORAGE_BUCKET || "assets";
}

export async function uploadProductAsset(
  key: string,
  buffer: Buffer,
  contentType: string
): Promise<{ url: string; storage: "neon-object-storage" | "inline-data-url" }> {
  if (isObjectStorageConfigured()) {
    const s3 = getS3Client();
    const bucket = getStorageBucket();
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );

    return {
      url: `/api/assets/${key}`,
      storage: "neon-object-storage",
    };
  }

  // Fallback when Object Storage env vars are not yet configured
  const base64 = buffer.toString("base64");
  return {
    url: `data:${contentType};base64,${base64}`,
    storage: "inline-data-url",
  };
}

export async function downloadProductAsset(key: string): Promise<{
  body: Uint8Array;
  contentType: string;
} | null> {
  if (!isObjectStorageConfigured()) return null;

  const s3 = getS3Client();
  const bucket = getStorageBucket();
  const res = await s3.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    })
  );

  if (!res.Body) return null;
  const body = await res.Body.transformToByteArray();
  return {
    body,
    contentType: res.ContentType || "application/octet-stream",
  };
}
