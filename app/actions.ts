// 이 파일이 하는 일: 누구나 쓸 수 있는 "서버 동작"을 모아 둡니다. (지금은 아이디어 올리기)
// "use server" 가 붙은 함수는 브라우저의 <form> 이 바로 호출할 수 있고, 실제 실행은 서버에서 됩니다.
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { uploadImage } from "@/lib/r2";
import { isR2Configured } from "@/lib/env";
import { Idea } from "@/models/Idea";

export type FormState = { error?: string };

const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4MB

export async function createIdea(_prev: FormState, formData: FormData): Promise<FormState> {
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const image = formData.get("image");

  if (!title || !content) return { error: "제목과 내용을 모두 입력하세요." };
  if (title.length > 100) return { error: "제목은 100자 이하로 써 주세요." };
  if (content.length > 2000) return { error: "내용은 2000자 이하로 써 주세요." };

  try {
    // 1) 이미지가 있으면 먼저 R2에 올리고 key를 받습니다.
    let imageKey: string | undefined;
    if (image instanceof File && image.size > 0) {
      if (!image.type.startsWith("image/")) return { error: "이미지 파일만 올릴 수 있어요." };
      if (image.size > MAX_IMAGE_BYTES) return { error: "이미지는 4MB 이하만 올릴 수 있어요." };
      if (!isR2Configured()) return { error: "R2가 셋팅되지 않아 이미지를 올릴 수 없어요. /setup 확인" };
      imageKey = await uploadImage(image);
    }

    // 2) 글은 MongoDB에 저장합니다.
    await connectDB();
    await Idea.create({ title, content, imageKey });
  } catch (err) {
    console.error(err);
    return { error: "저장하지 못했어요. /setup 에서 연결 상태를 확인하세요." };
  }

  revalidatePath("/");
  redirect("/");
}
