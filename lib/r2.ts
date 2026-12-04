// 이 파일이 하는 일: Cloudflare R2(파일 저장소)에 이미지를 올리고, 지우고, 읽습니다.
// R2는 Amazon S3와 같은 방식(S3 호환)이라 AWS의 S3 라이브러리를 그대로 씁니다.
// 필요한 환경변수: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { getR2Config } from "./env";

function getClient() {
  const config = getR2Config();
  if (!config) throw new Error("R2 환경변수가 없습니다. /setup 페이지를 확인하세요.");

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });
  return { client, config };
}

// 이미지 파일을 올리고, 저장된 이름(key)을 돌려줍니다. 이 key를 DB에 저장합니다.
export async function uploadImage(file: File): Promise<string> {
  const { client, config } = getClient();
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const key = `ideas/${Date.now()}-${randomUUID()}.${ext}`;

  await client.send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type || "application/octet-stream",
    }),
  );
  return key;
}

// 저장된 이미지를 지웁니다. (관리자 삭제 때 사용)
export async function deleteImage(key: string) {
  const { client, config } = getClient();
  await client.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: key }));
}

// 이미지 내용을 가져옵니다. (/api/image 에서 사용)
export async function getImage(key: string) {
  const { client, config } = getClient();
  return client.send(new GetObjectCommand({ Bucket: config.bucket, Key: key }));
}

// 화면에 보여 줄 이미지 주소를 만듭니다.
// R2_PUBLIC_URL 이 있으면 R2에서 바로, 없으면 우리 서버(/api/image)를 거쳐서 보여 줍니다.
export function imageUrl(key: string) {
  const publicUrl = getR2Config()?.publicUrl;
  return publicUrl ? `${publicUrl}/${key}` : `/api/image/${key}`;
}

// /setup 에서 "진짜로 버킷에 접근되는지" 확인할 때 씁니다.
export async function checkBucket() {
  const { client, config } = getClient();
  await client.send(new HeadBucketCommand({ Bucket: config.bucket }));
}
