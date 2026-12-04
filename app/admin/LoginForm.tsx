// 이 파일이 하는 일: 관리자 로그인 폼 (비밀번호 한 칸)
"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={formAction} className="max-w-sm space-y-4 rounded-lg border bg-white p-6">
      <label className="block">
        <span className="mb-1 block text-sm font-medium">관리자 비밀번호</span>
        <input name="password" type="password" required className="w-full rounded border px-3 py-2" />
      </label>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-gray-900 px-4 py-2 text-white hover:bg-gray-700 disabled:opacity-50"
      >
        {pending ? "확인 중..." : "로그인"}
      </button>
    </form>
  );
}
