// 이 파일이 하는 일: 관리자 화면(/admin).
// 로그인 전에는 비밀번호 폼, 로그인 후에는 통계와 아이디어 표(숨기기·삭제)를 보여 줍니다.
// 내 서비스로 바꿀 때: 모델에 필드를 추가했다면 아래 <table> 에 칸을 추가하세요.
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { isAdminConfigured, isDbConfigured } from "@/lib/env";
import { Idea } from "@/models/Idea";
import LoginForm from "./LoginForm";
import { deleteIdea, logout, toggleHidden } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isAdminConfigured()) {
    return (
      <Notice>
        ADMIN_PASSWORD 환경변수가 없어서 관리자 화면을 쓸 수 없어요. <SetupLink />
      </Notice>
    );
  }

  if (!(await isAdmin())) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">관리자 로그인</h1>
        <LoginForm />
      </div>
    );
  }

  if (!isDbConfigured()) {
    return (
      <Notice>
        로그인은 됐지만 데이터베이스가 연결되지 않았어요. <SetupLink />
      </Notice>
    );
  }

  let ideas, total, hiddenCount, withImage;
  try {
    await connectDB();
    [ideas, total, hiddenCount, withImage] = await Promise.all([
      Idea.find().sort({ createdAt: -1 }).limit(200).lean(),
      Idea.countDocuments(),
      Idea.countDocuments({ hidden: true }),
      Idea.countDocuments({ imageKey: { $exists: true, $ne: null } }),
    ]);
  } catch (err) {
    console.error(err);
    return (
      <Notice>
        데이터베이스에 연결하지 못했어요. <SetupLink />
      </Notice>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">관리자</h1>
        <form action={logout}>
          <button className="text-sm text-gray-500 hover:underline">로그아웃</button>
        </form>
      </div>

      {/* 통계 */}
      <div className="grid grid-cols-3 gap-3">
        <Stat label="전체" value={total} />
        <Stat label="숨김" value={hiddenCount} />
        <Stat label="이미지 있음" value={withImage} />
      </div>

      {/* 아이디어 표 */}
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-3">제목</th>
              <th className="p-3">이미지</th>
              <th className="p-3">작성일</th>
              <th className="p-3">상태</th>
              <th className="p-3">관리</th>
            </tr>
          </thead>
          <tbody>
            {ideas.map((idea) => {
              const id = String(idea._id);
              return (
                <tr key={id} className="border-t">
                  <td className="max-w-xs truncate p-3">{idea.title}</td>
                  <td className="p-3">{idea.imageKey ? "있음" : "-"}</td>
                  <td className="whitespace-nowrap p-3">
                    {new Date(idea.createdAt).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" })}
                  </td>
                  <td className="p-3">{idea.hidden ? "🙈 숨김" : "공개"}</td>
                  <td className="flex gap-2 p-3">
                    <form action={toggleHidden}>
                      <input type="hidden" name="id" value={id} />
                      <button className="rounded border px-2 py-1 hover:bg-gray-50">
                        {idea.hidden ? "보이기" : "숨기기"}
                      </button>
                    </form>
                    <form action={deleteIdea}>
                      <input type="hidden" name="id" value={id} />
                      <button className="rounded border border-red-300 px-2 py-1 text-red-600 hover:bg-red-50">
                        삭제
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
            {ideas.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-500">
                  아직 아이디어가 없어요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-white p-4 text-center">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-yellow-300 bg-yellow-50 p-6">{children}</div>;
}

function SetupLink() {
  return (
    <Link href="/setup" className="font-semibold text-blue-600 underline">
      /setup 에서 확인하세요.
    </Link>
  );
}
