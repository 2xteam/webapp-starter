// Next.js 설정 파일
// - 이미지 업로드를 서버 액션으로 받기 때문에 요청 크기 제한을 4MB로 올려 둡니다.
//   (Vercel 서버리스 함수의 요청 본문 한도가 약 4.5MB라서 그보다 작게 잡았습니다.)
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
