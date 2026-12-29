import { supabase } from "./supabase/client";

import { getCelestialImageSource } from "./celestial/images";

export const EQUIPMENT_LABELS = {
  naked_eye: "맨눈",
  binoculars: "쌍안경",
  telescope: "망원경",
  camera: "카메라",
};

// 현재 사용자의 관측 기록 조회
export async function getObservations(userId, limit = null) {
  if (!userId) {
    return [];
  }

  let query = supabase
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

  if (limit !== null) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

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

// 개별 관측 기록 상세 조회
export async function getObservation(id, userId) {
  if (!id || !userId) {
    return null;
  }

  const { data, error } = await supabase
    .from("observations")
    .select(
      `
      id,
      user_id,
      celestial_object_id,
      observed_at,
      location_name,
      equipment,
      equipment_detail,
      rating,
      duration_minutes,
      note,
      created_at,

      celestial_objects (
        id,
        catalog_name,
        name_en,
        name_ko,
        type,
        distance,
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
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  const sortedImages = [...(data.observation_images || [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );

  // 모든 관측 사진의 Signed URL 생성
  const images = await Promise.all(
    sortedImages.map(async image => {
      if (!image.image_url) {
        return {
          ...image,
          signedUrl: null,
        };
      }

      const { data: signedData } = await supabase.storage
        .from("observation-images")
        .createSignedUrl(image.image_url, 60 * 60);

      return {
        ...image,
        signedUrl: signedData?.signedUrl ?? null,
      };
    }),
  );

  const validImages = images.filter(image => Boolean(image.signedUrl));

  return {
    ...data,
    images: validImages,
    hasImageError: validImages.length !== sortedImages.length,
  };
}

// 새로운 관측 기록 생성
export async function createObservation(userId, payload) {
  if (!userId) {
    throw new Error("로그인이 필요합니다.");
  }

  const { data, error } = await supabase
    .from("observations")
    .insert({
      ...payload,
      user_id: userId,
    })
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

// 관측 기록 수정
export async function updateObservation(id, userId, payload) {
  if (!id || !userId) {
    throw new Error("관측 기록 정보가 없습니다.");
  }

  const { data, error } = await supabase
    .from("observations")
    .update(payload)
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) throw error;

  return data;
}

// 관측 기록 삭제
export async function deleteObservation(id, userId) {
  if (!id || !userId) {
    throw new Error("관측 기록 정보가 없습니다.");
  }

  // 1. 본인 기록인지 확인하고 사진 경로 확보
  const { data: observation, error: fetchError } = await supabase
    .from("observations")
    .select(
      `
        id,
        observation_images (
          image_url
        )
      `,
    )
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (fetchError) throw fetchError;

  const storagePaths = (observation.observation_images || [])
    .map(image => image.image_url)
    .filter(Boolean);

  // 2. 관측 기록 삭제
  const { error: deleteError } = await supabase
    .from("observations")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (deleteError) throw deleteError;

  // 3. Storage 실제 파일 삭제
  let cleanupFailed = false;

  if (storagePaths.length) {
    try {
      const { error: storageError } = await supabase.storage
        .from("observation-images")
        .remove(storagePaths);

      if (storageError) throw storageError;
    } catch (error) {
      console.error("관측 사진 정리 오류:", error.message);

      cleanupFailed = true;
    }
  }

  return { cleanupFailed };
}
