// 이 파일이 하는 일: 홈 화면. DB에서 아이디어 목록을 읽어 카드로 보여 줍니다.
// 환경변수가 아직 없으면 목록 대신 "/setup에서 셋팅을 확인하세요" 안내를 보여 줍니다.
import Link from "next/link";
import { connectDB } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { imageUrl } from "@/lib/r2";
import { Idea } from "@/models/Idea";

// 항상 최신 목록을 보여 주도록 매 요청마다 새로 그립니다.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  if (!isDbConfigured()) return <SetupNotice />;

  let ideas;
  try {
    await connectDB();
    ideas = await Idea.find({ hidden: false }).sort({ createdAt: -1 }).limit(50).lean();
  } catch (err) {
    console.error(err);
    return <SetupNotice message="데이터베이스에 연결하지 못했어요." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">아이디어 목록</h1>
        <Link href="/new" className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
          + 아이디어 올리기
        </Link>
      </div>

      {ideas.length === 0 && (
        <p className="rounded border border-dashed bg-white p-8 text-center text-gray-500">
          아직 아이디어가 없어요. 첫 아이디어를 올려 보세요!
        </p>
      )}

      <ul className="grid gap-4 sm:grid-cols-2">
        {ideas.map((idea) => (
          <li key={String(idea._id)} className="overflow-hidden rounded-lg border bg-white">
            {idea.imageKey && (
              // next/image 대신 <img> 를 써서 별도 설정 없이 R2 이미지를 보여 줍니다.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl(idea.imageKey)} alt="" className="h-48 w-full object-cover" />
            )}
            <div className="space-y-2 p-4">
              <h2 className="font-semibold">{idea.title}</h2>
              <p className="whitespace-pre-wrap text-sm text-gray-700">{idea.content}</p>
              <p className="text-xs text-gray-400">
                {new Date(idea.createdAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SetupNotice({ message }: { message?: string }) {
  return (
    <div className="rounded-lg border border-yellow-300 bg-yellow-50 p-6">
      <h1 className="mb-2 text-xl font-bold">셋팅이 아직 안 됐어요</h1>
      <p className="text-gray-700">
        {message ?? "데이터베이스(MongoDB) 연결 주소가 없어요."}{" "}
        <Link href="/setup" className="font-semibold text-blue-600 underline">
          /setup
        </Link>
        에서 셋팅을 확인하세요.
      </p>
    </div>
  );
}
