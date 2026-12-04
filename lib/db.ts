// 이 파일이 하는 일: MongoDB(Atlas)에 연결합니다.
// 연결 주소는 환경변수 MONGODB_URI 에서 가져옵니다. (lib/env.ts 참고)
// 서버리스(Vercel)에서는 요청마다 코드가 다시 실행될 수 있어서,
// 한 번 만든 연결을 global 에 저장해 두고 재사용합니다.
import mongoose from "mongoose";
import { getMongoUri } from "./env";

type Cache = { promise: Promise<typeof mongoose> | null };
const globalForDb = globalThis as unknown as { _mongoose?: Cache };
const cache: Cache = globalForDb._mongoose ?? { promise: null };
globalForDb._mongoose = cache;

export async function connectDB() {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error("MONGODB_URI 환경변수가 없습니다. /setup 페이지를 확인하세요.");
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 5000, // 5초 안에 못 붙으면 실패로 처리
      })
      .catch((err) => {
        cache.promise = null; // 실패하면 다음 요청에서 다시 시도
        throw err;
      });
  }
  return cache.promise;
}
