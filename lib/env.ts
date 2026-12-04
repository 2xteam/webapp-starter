// 이 파일이 하는 일: 환경변수를 한곳에서 읽고, "셋팅이 됐는지"를 알려 줍니다.
// 다른 파일들은 process.env를 직접 읽지 않고 여기 함수를 씁니다.

// MongoDB 연결 주소를 찾습니다.
// - Vercel 마켓플레이스에서 MongoDB Atlas를 추가하면 MONGODB_URI 가 자동으로 들어갑니다.
// - 연결할 때 "접두사(prefix)"를 붙였다면 STORAGE_MONGODB_URI 처럼 이름 앞에 뭔가 붙을 수 있어서
//   이름이 _MONGODB_URI 로 끝나는 변수도 받아 줍니다.
// - 직접 넣는 경우를 위해 MONGODB_URL, DATABASE_URL(mongodb로 시작할 때만)도 받아 줍니다.
export function getMongoUri(): string | undefined {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  if (process.env.MONGODB_URL) return process.env.MONGODB_URL;

  const prefixed = Object.keys(process.env).find((name) => name.endsWith("_MONGODB_URI"));
  if (prefixed && process.env[prefixed]) return process.env[prefixed];

  const dbUrl = process.env.DATABASE_URL;
  if (dbUrl && dbUrl.startsWith("mongodb")) return dbUrl;

  return undefined;
}

// Cloudflare R2 설정값 (4개가 모두 있어야 사용 가능)
export function getR2Config() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;
  // 선택: 버킷을 공개(Public)로 열었다면 그 주소. 없으면 /api/image 를 거쳐서 보여 줍니다.
  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) return null;
  return { accountId, accessKeyId, secretAccessKey, bucket, publicUrl };
}

// 빠진 R2 변수 이름 목록 (/setup 화면에서 보여 주기용)
export function missingR2Vars(): string[] {
  return ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET"].filter(
    (name) => !process.env[name],
  );
}

export function getAdminPassword(): string | undefined {
  return process.env.ADMIN_PASSWORD || undefined;
}

export const isDbConfigured = () => Boolean(getMongoUri());
export const isR2Configured = () => Boolean(getR2Config());
export const isAdminConfigured = () => Boolean(getAdminPassword());
