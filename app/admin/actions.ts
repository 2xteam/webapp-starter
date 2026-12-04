// 이 파일이 하는 일: 관리자 전용 서버 동작 (로그인, 로그아웃, 숨기기, 삭제)
// 로그인 외의 동작은 모두 isAdmin() 으로 먼저 확인합니다.
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE, checkPassword, isAdmin, sessionToken } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { deleteImage } from "@/lib/r2";
import { isR2Configured } from "@/lib/env";
import { Idea } from "@/models/Idea";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) return { error: "비밀번호가 틀렸어요." };

  (await cookies()).set(ADMIN_COOKIE, sessionToken(password), {
    httpOnly: true, // 자바스크립트에서 못 읽게
    secure: process.env.NODE_ENV === "production", // 배포 환경에선 https 에서만
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7일
  });
  revalidatePath("/admin");
  return {};
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  revalidatePath("/admin");
}

async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("관리자 로그인이 필요합니다.");
  await connectDB();
}

// 숨기기 ↔ 다시 보이기
export async function toggleHidden(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const idea = await Idea.findById(id);
  if (!idea) return;
  idea.hidden = !idea.hidden;
  await idea.save();
  revalidatePath("/admin");
  revalidatePath("/");
}

// 삭제: DB 글과 R2 이미지를 함께 지웁니다.
export async function deleteIdea(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const idea = await Idea.findById(id);
  if (!idea) return;

  if (idea.imageKey && isR2Configured()) {
    try {
      await deleteImage(idea.imageKey);
    } catch (err) {
      console.error("R2 이미지 삭제 실패 (글은 계속 삭제합니다)", err);
    }
  }
  await idea.deleteOne();
  revalidatePath("/admin");
  revalidatePath("/");
}
