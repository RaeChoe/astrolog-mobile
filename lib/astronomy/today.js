const API_URL = process.env.EXPO_PUBLIC_ASTROLOG_API_URL;

export async function getTodaySkyData({ signal } = {}) {
  if (!API_URL) {
    throw new Error("AstroLog API 주소가 설정되지 않았습니다.");
  }

  const response = await fetch(`${API_URL.replace(/\/+$/, "")}/api/today`, { signal });

  if (!response.ok) {
    throw new Error("관측 환경 정보를 불러오지 못했습니다.");
  }

  const data = await response.json();

  if (!["live", "fallback"].includes(data?.source)) {
    throw new Error("올바르지 않은 API 응답입니다.");
  }

  return data;
}
