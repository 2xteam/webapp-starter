// 이 파일이 하는 일: R2에 있는 이미지를 브라우저에 전달합니다.
// R2 버킷을 공개(R2_PUBLIC_URL)로 열지 않았을 때 이 주소(/api/image/...)로 이미지를 보여 줍니다.
import { getImage } from "@/lib/r2";
import { isR2Configured } from "@/lib/env";

export async function GET(_req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  if (!isR2Configured()) return new Response("R2 not configured", { status: 404 });

  const { key } = await ctx.params;
  const objectKey = key.join("/");
  // 이 앱이 올린 이미지(ideas/ 폴더)만 보여 줍니다.
  if (!objectKey.startsWith("ideas/") || objectKey.includes("..")) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const obj = await getImage(objectKey);
    const body = obj.Body?.transformToWebStream();
    if (!body) return new Response("Not found", { status: 404 });
    return new Response(body, {
      headers: {
        "Content-Type": obj.ContentType ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
