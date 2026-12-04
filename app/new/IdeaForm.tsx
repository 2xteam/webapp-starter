// 이 파일이 하는 일: 아이디어 입력 폼. 에러 메시지와 "저장 중..." 표시 때문에 브라우저 쪽 컴포넌트로 만듭니다.
"use client";

import { useActionState } from "react";
import { createIdea, type FormState } from "../actions";

export default function IdeaForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(createIdea, {});

  return (
    <form action={formAction} className="space-y-4 rounded-lg border bg-white p-6">
      <label className="block">
        <span className="mb-1 block text-sm font-medium">제목</span>
        <input name="title" required maxLength={100} className="w-full rounded border px-3 py-2" />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">내용</span>
        <textarea name="content" required maxLength={2000} rows={6} className="w-full rounded border px-3 py-2" />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">이미지 (선택, 4MB 이하)</span>
        <input name="image" type="file" accept="image/*" className="text-sm" />
      </label>

      {state.error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {pending ? "저장 중..." : "올리기"}
      </button>
    </form>
  );
}
