// 이 파일이 하는 일: 셋팅 확인 화면(/setup).
// DB 연결, R2 설정, 관리자 비밀번호가 됐는지 초록/빨강으로 보여 줍니다.
// 강의 중 "붙었나?" 확인하는 화면이에요. 비밀값 자체는 절대 화면에 보여 주지 않습니다.
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { checkBucket } from "@/lib/r2";
import { getR2Config, isAdminConfigured, isDbConfigured, missingR2Vars } from "@/lib/env";

export const dynamic = "force-dynamic";

type Check = { name: string; ok: boolean; detail: string; help?: string };

async function checkDb(): Promise<Check> {
  const name = "데이터베이스 (MongoDB Atlas)";
  if (!isDbConfigured()) {
    return {
      name,
      ok: false,
      detail: "MONGODB_URI 환경변수가 없어요.",
      help: "Vercel 프로젝트 → Storage(또는 Marketplace) → MongoDB Atlas 추가 → 프로젝트에 연결하면 MONGODB_URI 가 자동으로 들어갑니다. 로컬은 .env.local 에 넣으세요.",
    };
  }
  try {
    await connectDB();
    await mongoose.connection.db?.admin().ping();
    return { name, ok: true, detail: `연결됨 (DB 이름: ${mongoose.connection.name})` };
  } catch (err) {
    return {
      name,
      ok: false,
      detail: `주소는 있지만 연결 실패: ${shortError(err)}`,
      help: "Atlas → Network Access 에서 0.0.0.0/0(모든 IP) 허용이 됐는지, 연결 주소의 아이디/비밀번호가 맞는지 확인하세요.",
    };
  }
}

async function checkR2(): Promise<Check> {
  const name = "파일 저장소 (Cloudflare R2)";
  const config = getR2Config();
  if (!config) {
    return {
      name,
      ok: false,
      detail: `빠진 환경변수: ${missingR2Vars().join(", ")}`,
      help: "Cloudflare → R2 → 버킷 만들기 → Manage API Tokens 에서 키 발급 → Vercel → Settings → Environment Variables 에 넣고 재배포하세요.",
    };
  }
  try {
    await checkBucket();
    return {
      name,
      ok: true,
      detail: `버킷 "${config.bucket}" 접근됨 · 이미지 주소: ${config.publicUrl ? "R2_PUBLIC_URL" : "/api/image 경유"}`,
    };
  } catch (err) {
    return {
      name,
      ok: false,
      detail: `값은 있지만 버킷에 접근 실패: ${shortError(err)}`,
      help: "R2_ACCOUNT_ID(계정 ID), 버킷 이름 철자, API 토큰 권한(Object Read & Write)과 적용 버킷을 확인하세요.",
    };
  }
}

function checkAdmin(): Check {
  const name = "관리자 비밀번호";
  return isAdminConfigured()
    ? { name, ok: true, detail: "설정됨 (/admin 에서 로그인할 수 있어요)" }
    : {
        name,
        ok: false,
        detail: "ADMIN_PASSWORD 환경변수가 없어요.",
        help: "Vercel → Settings → Environment Variables 에 ADMIN_PASSWORD 를 넣고 재배포하세요.",
      };
}

function shortError(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.length > 160 ? msg.slice(0, 160) + "…" : msg;
}

export default async function SetupPage() {
  const checks = await Promise.all([checkDb(), checkR2(), Promise.resolve(checkAdmin())]);
  const allOk = checks.every((c) => c.ok);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">셋팅 확인</h1>
      <p className={`rounded p-3 font-medium ${allOk ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
        {allOk ? "🎉 모두 준비됐어요!" : "아직 안 된 항목이 있어요. 빨간 칸의 안내를 따라 해 보세요."}
      </p>

      <ul className="space-y-3">
        {checks.map((c) => (
          <li
            key={c.name}
            className={`rounded-lg border-l-8 bg-white p-4 shadow-sm ${c.ok ? "border-green-500" : "border-red-500"}`}
          >
            <div className="flex items-center gap-2 font-semibold">
              <span>{c.ok ? "🟢" : "🔴"}</span>
              <span>{c.name}</span>
              <span className={`ml-auto text-sm ${c.ok ? "text-green-700" : "text-red-700"}`}>
                {c.ok ? "OK" : "안 됨"}
              </span>
            </div>
            <p className="mt-1 break-all text-sm text-gray-700">{c.detail}</p>
            {c.help && <p className="mt-1 text-sm text-gray-500">👉 {c.help}</p>}
          </li>
        ))}
      </ul>

      <p className="text-sm text-gray-500">
        Vercel에서 환경변수를 바꾼 뒤에는 꼭 <b>Deployments → 최신 배포 → Redeploy</b> 를 눌러야 반영돼요.
      </p>
    </div>
  );
}
