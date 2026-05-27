import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  CreateBucketCommand,
  HeadBucketCommand,
} from "@aws-sdk/client-s3";

export const minio = new S3Client({
  endpoint: process.env.MINIO_ENDPOINT || "http://localhost:9000",
  credentials: {
    accessKeyId: process.env.MINIO_ACCESS_KEY || "minioadmin",
    secretAccessKey: process.env.MINIO_SECRET_KEY || "minioadmin",
  },
  region: "us-east-1",
  forcePathStyle: true,
});

const BUCKET = process.env.MINIO_BUCKET || "getmdart";

export async function ensureBucket() {
  try {
    await minio.send(new HeadBucketCommand({ Bucket: BUCKET }));
  } catch {
    await minio.send(new CreateBucketCommand({ Bucket: BUCKET }));
  }
}

export async function uploadFile(
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  await minio.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  return key;
}

export async function getFile(key: string) {
  return minio.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
}

export function getPublicUrl(key: string): string {
  const endpoint = process.env.MINIO_PUBLIC_ENDPOINT || process.env.MINIO_ENDPOINT || "http://localhost:9000";
  return `${endpoint}/${BUCKET}/${key}`;
}

export async function uploadAvatar(userId: string, buffer: Buffer, ext: string): Promise<string> {
  const key = `avatars/${userId}/${Date.now()}.${ext}`;
  await uploadFile(key, buffer, ext === "webp" ? "image/webp" : "image/png");
  return key;
}
