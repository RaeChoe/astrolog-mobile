import * as WebBrowser from "expo-web-browser";

import { supabase } from "./client";

const REDIRECT_URL = "astrolog://observatory";

export async function signInWithGoogle() {
  // 1. Google 인증 URL 요청
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: REDIRECT_URL,
      skipBrowserRedirect: true,
      queryParams: {
        prompt: "select_account",
      },
    },
  });

  if (error) {
    throw error;
  }

  if (!data?.url) {
    throw new Error("Google 인증 URL을 가져오지 못했습니다.");
  }

  // 2. 외부 인증 브라우저 열기
  const result = await WebBrowser.openAuthSessionAsync(data.url, REDIRECT_URL);

  // 3. 사용자가 인증을 취소한 경우
  if (result.type !== "success") {
    return null;
  }

  // 4. 앱으로 전달된 인증 결과 확인
  const url = new URL(result.url);

  if (
    url.protocol !== "astrolog:" ||
    url.hostname !== "observatory" ||
    !["", "/"].includes(url.pathname)
  ) {
    throw new Error("잘못된 인증 응답입니다.");
  }

  const params = new URLSearchParams(url.hash.slice(1));

  if (params.get("error") || url.searchParams.get("error")) {
    throw new Error("Google 인증에 실패했습니다.");
  }

  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");

  if (!accessToken || !refreshToken) {
    throw new Error("인증 토큰을 가져오지 못했습니다.");
  }

  // 5. Supabase 세션 생성
  const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  if (sessionError) {
    throw sessionError;
  }

  return sessionData.session;
}
