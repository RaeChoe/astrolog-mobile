import { supabase } from "../supabase/client";

import { getCelestialObjects } from "./objects";

// 천체별 관측 횟수 조회
async function getObservationCounts(userId) {
  const counts = new Map();

  const pageSize = 500;

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("observations")
      .select("id, celestial_object_id")
      .eq("user_id", userId)
      .order("id")
      .range(offset, offset + pageSize - 1);

    if (error) throw error;

    const records = data ?? [];

    records.forEach(record => {
      const objectId = String(record.celestial_object_id);

      counts.set(objectId, (counts.get(objectId) ?? 0) + 1);
    });

    if (records.length < pageSize) break;

    offset += pageSize;
  }

  return counts;
}

// 사용자 천체 도감 조회
export async function getCollectionObjects(userId) {
  if (!userId) {
    throw new Error("로그인이 필요합니다.");
  }

  const [objects, observationCounts] = await Promise.all([
    getCelestialObjects(),
    getObservationCounts(userId),
  ]);

  return objects.map(object => {
    const observationCount = observationCounts.get(String(object.id)) ?? 0;

    return {
      ...object,
      observed: observationCount > 0,
      observationCount,
    };
  });
}
