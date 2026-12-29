import * as Location from "expo-location";

const REGION_LABELS = {
  Seoul: "서울",
  Busan: "부산",
  Incheon: "인천",
  Daegu: "대구",
  Daejeon: "대전",
  Gwangju: "광주",
  Ulsan: "울산",
  Sejong: "세종",

  Gyeonggi: "경기도",
  "Gyeonggi-do": "경기도",
  Gangwon: "강원도",
  "Gangwon-do": "강원도",

  Chungcheongbuk: "충청북도",
  "Chungcheongbuk-do": "충청북도",
  Chungcheongnam: "충청남도",
  "Chungcheongnam-do": "충청남도",

  Jeollabuk: "전북특별자치도",
  "Jeollabuk-do": "전북특별자치도",
  Jeollanam: "전라남도",
  "Jeollanam-do": "전라남도",

  Gyeongsangbuk: "경상북도",
  "Gyeongsangbuk-do": "경상북도",
  Gyeongsangnam: "경상남도",
  "Gyeongsangnam-do": "경상남도",

  Jeju: "제주",
  "Jeju-do": "제주",
};

async function getLocationLabel(latitude, longitude) {
  let timeout;

  try {
    const addresses = await Promise.race([
      Location.reverseGeocodeAsync({
        latitude,
        longitude,
      }),

      new Promise(resolve => {
        timeout = setTimeout(() => resolve([]), 4000);
      }),
    ]);

    const address = addresses[0];

    if (!address) {
      return "현재 위치";
    }

    const names = [
      ...new Set(
        [address.region, address.city]
          .filter(Boolean)
          .map(name => REGION_LABELS[name] || name)
          .filter(name => /[가-힣]/.test(name)),
      ),
    ];

    return names.join(" ") || "현재 위치";
  } catch {
    return "현재 위치";
  } finally {
    clearTimeout(timeout);
  }
}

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
        accuracy: Location.Accuracy.High,
        mayShowUserSettingsDialog: false,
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

    const label = await getLocationLabel(latitude, longitude);

    return {
      latitude,
      longitude,
      label,
    };
  } finally {
    clearTimeout(timeout);
  }
}
