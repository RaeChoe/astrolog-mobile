import * as Location from "expo-location";

export async function getCurrentLocation() {
  const permission = await Location.requestForegroundPermissionsAsync();

  if (!permission.granted) {
    throw new Error("위치 권한이 허용되지 않았습니다.");
  }

  const enabled = await Location.hasServicesEnabledAsync();

  if (!enabled) {
    throw new Error("기기의 위치 서비스를 활성화해주세요.");
  }

  let timeout;

  try {
    const position = await Promise.race([
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }),

      new Promise((_, reject) => {
        timeout = setTimeout(() => {
          reject(new Error("위치 확인 시간이 초과되었습니다."));
        }, 20000);
      }),
    ]);

    const latitude = Number(position.coords.latitude.toFixed(2));

    const longitude = Number(position.coords.longitude.toFixed(2));

    if (latitude < 32.5 || latitude > 39.5 || longitude < 124 || longitude > 132) {
      throw new Error("현재 국내 관측 환경 정보만 지원합니다.");
    }

    return {
      latitude,
      longitude,
    };
  } finally {
    clearTimeout(timeout);
  }
}
