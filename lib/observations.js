import { supabase } from "./supabase/client";

import { getCelestialImageSource } from "./celestial/images";

export const EQUIPMENT_LABELS = {
  naked_eye: "맨눈",
  binoculars: "쌍안경",
  telescope: "망원경",
  camera: "카메라",
};

// 현재 사용자의 관측 기록 조회
export async function getObservations(userId) {
  if (!userId) {
    return [];
  }

  const { data, error } = await supabase
    .from("observations")
    .select(
      `
      id,
      observed_at,
      location_name,
      equipment,
      equipment_detail,
      rating,
      duration_minutes,
      note,

      celestial_objects (
        id,
        catalog_name,
        name_en,
        name_ko,
        type,
        image_url,
        external_id
      ),

      observation_images (
        id,
        image_url,
        sort_order
      )
    `,
    )
    .eq("user_id", userId)
    .order("observed_at", {
      ascending: false,
    });

  if (error) {
    throw error;
  }

  // 관측 기록별 대표 이미지 처리
  const records = await Promise.all(
    (data || []).map(async observation => {
      const images = [...(observation.observation_images || [])].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
      );

      const representative = images[0];

      let thumbnail = null;

      // 실제 관측 사진의 Signed URL 생성
      if (representative?.image_url) {
        const { data: signedData } = await supabase.storage
          .from("observation-images")
          .createSignedUrl(representative.image_url, 60 * 60);

        thumbnail = signedData?.signedUrl || null;
      }

      // 관측 사진이 없으면 천체 이미지 사용
      if (!thumbnail) {
        thumbnail = getCelestialImageSource(observation.celestial_objects ?? {}).uri;
      }

      return {
        ...observation,
        thumbnail,
        imageCount: images.length,
      };
    }),
  );

  return records;
}

// 월별 관측 기록 그룹화
export function groupObservationsByMonth(observations) {
  const groups = {};

  observations.forEach(observation => {
    const date = new Date(observation.observed_at);

    const key = new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
    })
      .format(date)
      .toUpperCase();

    if (!groups[key]) {
      groups[key] = [];
    }

    groups[key].push(observation);
  });

  return Object.entries(groups).map(([title, data]) => ({
    title,
    data,
  }));
}
