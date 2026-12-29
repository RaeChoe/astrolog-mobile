const API_URL = process.env.EXPO_PUBLIC_ASTROLOG_API_URL;

export async function getCurrentObservation({ externalId, location, signal }) {
  if (!API_URL) {
    throw new Error("API 주소가 설정되지 않았습니다.");
  }

  const response = await fetch(`${API_URL.replace(/\/+$/, "")}/api/observation`, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      externalId,
      location: location
        ? {
            latitude: location.latitude,
            longitude: location.longitude,
          }
        : null,
    }),

    signal,
  });

  if (!response.ok) {
    throw new Error("관측 정보를 불러오지 못했습니다.");
  }

  return response.json();
}
