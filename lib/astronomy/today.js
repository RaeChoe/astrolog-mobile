const API_URL = process.env.EXPO_PUBLIC_ASTROLOG_API_URL;

export async function getTodaySkyData({ signal, location } = {}) {
  if (!API_URL) {
    throw new Error("AstroLog API 주소가 설정되지 않았습니다.");
  }

  const url = `${API_URL.replace(/\/+$/, "")}/api/today`;

  const options = location
    ? {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          latitude: location.latitude,
          longitude: location.longitude,
        }),
        signal,
      }
    : {
        method: "GET",
        signal,
      };

  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error("관측 환경 정보를 불러오지 못했습니다.");
  }

  const data = await response.json();

  if (!["live", "fallback"].includes(data?.source)) {
    throw new Error("올바르지 않은 API 응답입니다.");
  }

  return data;
}
