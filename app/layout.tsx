// 이 파일이 하는 일: 모든 페이지에 공통으로 들어가는 틀(상단 메뉴 등)을 만듭니다.
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "아이디어 보드",
  description: "Next.js + MongoDB Atlas + Cloudflare R2 + Vercel 시작 템플릿",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen">
        <header className="border-b bg-white">
          <nav className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-3 text-sm">
            <Link href="/" className="text-base font-bold">
              💡 아이디어 보드
            </Link>
            <Link href="/new" className="hover:underline">
              새 아이디어
            </Link>
            <span className="flex-1" />
            <Link href="/setup" className="text-gray-500 hover:underline">
              셋팅 확인
            </Link>
            <Link href="/admin" className="text-gray-500 hover:underline">
              관리자
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
