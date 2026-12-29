import { File } from "expo-file-system";

import { supabase } from "./supabase/client";

export const MAX_IMAGES = 5;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// 이미지 파일 유효성 검사
export function validateImage(asset) {
  const file = new File(asset.uri);
  const mimeType = file.type || asset.mimeType;

  if (!Object.hasOwn(IMAGE_TYPES, mimeType)) {
    throw new Error("JPG, PNG, WEBP 이미지만 첨부할 수 있습니다.");
  }

  if (!file.exists || !file.size) {
    throw new Error("사진 파일을 읽을 수 없습니다.");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("사진은 장당 최대 5MB까지 첨부할 수 있습니다.");
  }

  return {
    file,
    mimeType,
    extension: IMAGE_TYPES[mimeType],
  };
}

// 관측 사진 업로드
export async function uploadObservationImages({
  userId,
  observationId,
  images = [],
  startOrder = 0,
}) {
  if (!images.length) return;

  if (!userId || !observationId) {
    throw new Error("관측 기록 정보가 없습니다.");
  }

  if (images.length + startOrder > MAX_IMAGES) {
    throw new Error("관측 사진은 최대 5장까지 첨부할 수 있습니다.");
  }

  const uploaded = [];

  try {
    for (let index = 0; index < images.length; index++) {
      const { file, mimeType, extension } = validateImage(images[index]);

      // 로컬 파일을 ArrayBuffer로 변환
      const buffer = await file.arrayBuffer();

      const uniqueName = `${Date.now()}-${index}-${Math.random()
        .toString(36)
        .slice(2)}.${extension}`;

      const storagePath = `${userId}/${observationId}/${uniqueName}`;

      const { error } = await supabase.storage
        .from("observation-images")
        .upload(storagePath, buffer, {
          contentType: mimeType,
          cacheControl: "3600",
          upsert: false,
        });

      if (error) throw error;

      uploaded.push({
        observation_id: observationId,
        image_url: storagePath,
        sort_order: startOrder + index,
      });
    }

    // 관측 기록과 이미지 연결
    const { error } = await supabase.from("observation_images").insert(uploaded);

    if (error) throw error;
  } catch (error) {
    // 실패 시 이미 업로드한 사진 정리 시도
    if (uploaded.length) {
      const { error: cleanupError } = await supabase.storage
        .from("observation-images")
        .remove(uploaded.map(image => image.image_url));

      if (cleanupError) {
        console.error("사진 정리 실패:", cleanupError.message);
      }
    }

    throw error;
  }
}
