import { supabase } from "./supabase/client";
import { getObservations } from "./observations";

// 통계 계산에 필요한 관측 데이터만 조회
async function getObservationStatistics(userId) {
  const observations = [];
  const pageSize = 500;

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("observations")
      .select(
        `
        id,
        celestial_object_id,
        observed_at,
        duration_minutes,
        rating
      `,
      )
      .eq("user_id", userId)
      .order("id")
      .range(offset, offset + pageSize - 1);

    if (error) throw error;

    const records = data ?? [];

    observations.push(...records);

    if (records.length < pageSize) break;

    offset += pageSize;
  }

  return observations;
}

// 한국 시간 기준 연도와 월 계산
function getYearMonth(value) {
  const date = new Date(value);

  const parts = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "numeric",
    timeZone: "Asia/Seoul",
  }).formatToParts(date);

  return {
    year: Number(parts.find(part => part.type === "year")?.value),
    month: Number(parts.find(part => part.type === "month")?.value),
  };
}

// 관측 시간 포맷
export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (!hours) {
    return `${remaining}분`;
  }

  return remaining ? `${hours}시간 ${remaining}분` : `${hours}시간`;
}

// 나의 관측 통계 조회
export async function getObservatoryOverview(userId) {
  if (!userId) {
    throw new Error("로그인이 필요합니다.");
  }

  const [observations, objectsResult, favoritesResult, recentObservations] = await Promise.all([
    getObservationStatistics(userId),

    supabase.from("celestial_objects").select("id", {
      count: "exact",
      head: true,
    }),

    supabase
      .from("favorites")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("user_id", userId),

    getObservations(userId, 3),
  ]);

  if (objectsResult.error) {
    throw objectsResult.error;
  }

  if (favoritesResult.error) {
    throw favoritesResult.error;
  }

  // 전체 관측 횟수
  const totalObservations = observations.length;

  // 중복을 제거한 관측 천체 수
  const observedObjects = new Set(
    observations.map(record => record.celestial_object_id).filter(id => id != null),
  ).size;

  const totalObjects = objectsResult.count ?? 0;
  const favoriteCount = favoritesResult.count ?? 0;

  // 총 관측 시간
  const totalMinutes = observations.reduce(
    (sum, record) => sum + (Number(record.duration_minutes) || 0),
    0,
  );

  // 평균 만족도
  const ratings = observations
    .map(record => Number(record.rating))
    .filter(rating => rating >= 1 && rating <= 5);

  const averageRating = ratings.length
    ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
    : null;

  // 도감 수집률
  const collectionProgress = totalObjects ? Math.round((observedObjects / totalObjects) * 100) : 0;

  // 올해 월별 관측 통계
  const { year, month: currentMonth } = getYearMonth(new Date());

  const monthlyObservations = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    count: 0,
  }));

  observations.forEach(record => {
    const observed = getYearMonth(record.observed_at);

    if (observed.year === year && observed.month >= 1 && observed.month <= 12) {
      monthlyObservations[observed.month - 1].count += 1;
    }
  });

  const yearlyObservations = monthlyObservations.reduce((sum, month) => sum + month.count, 0);

  return {
    totalObservations,
    observedObjects,
    totalObjects,
    favoriteCount,
    totalMinutes,
    averageRating,
    collectionProgress,
    recentObservations,
    monthlyObservations,
    yearlyObservations,
    year,
    currentMonth,
  };
}
