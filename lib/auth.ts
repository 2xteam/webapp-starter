// 이 파일이 하는 일: 관리자 로그인 여부를 쿠키로 확인합니다. (아주 단순한 방식)
// - 로그인하면 ADMIN_PASSWORD로 만든 "도장 값"을 httpOnly 쿠키에 넣습니다.
//   (비밀번호 자체를 쿠키에 넣지 않으려고 해시값을 씁니다.)
// - 비밀번호를 바꾸면 도장 값도 바뀌어서 기존 로그인은 자동으로 풀립니다.
import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { getAdminPassword } from "./env";

export const ADMIN_COOKIE = "admin_session";

export function sessionToken(password: string) {
  return createHash("sha256").update(`webapp-starter:${password}`).digest("hex");
}

export function checkPassword(input: string) {
  const password = getAdminPassword();
  if (!password) return false;
  const a = Buffer.from(sessionToken(input));
  const b = Buffer.from(sessionToken(password));
  return timingSafeEqual(a, b);
}

export async function isAdmin() {
  const password = getAdminPassword();
  if (!password) return false;
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  return value === sessionToken(password);
}
