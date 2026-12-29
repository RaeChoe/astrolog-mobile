import { supabase } from "./supabase/client";

import { File } from "expo-file-system";

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("nickname, avatar_url, created_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function getProfileAvatarUrl(avatarPath) {
  if (!avatarPath) {
    return null;
  }

  // Google 등 외부 프로필 이미지
  if (avatarPath.startsWith("https://") || avatarPath.startsWith("http://")) {
    return avatarPath;
  }

  // Supabase에 업로드한 프로필 이미지
  const { data, error } = await supabase.storage
    .from("profile-images")
    .createSignedUrl(avatarPath, 60 * 60);

  if (error) {
    throw error;
  }

  return data?.signedUrl ?? null;
}

export const MAX_AVATAR_SIZE = 3 * 1024 * 1024;

const AVATAR_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// 프로필 이미지 유효성 검사
export function validateAvatar(asset) {
  const file = new File(asset.uri);
  const mimeType = file.type || asset.mimeType;

  if (!Object.hasOwn(AVATAR_TYPES, mimeType)) {
    throw new Error("JPG, PNG, WEBP 이미지만 사용할 수 있습니다.");
  }

  if (!file.exists || !file.size) {
    throw new Error("이미지를 읽을 수 없습니다.");
  }

  if (file.size > MAX_AVATAR_SIZE) {
    throw new Error("프로필 사진은 최대 3MB까지 사용할 수 있습니다.");
  }

  return {
    file,
    mimeType,
    extension: AVATAR_TYPES[mimeType],
  };
}

// 프로필 수정
export async function updateProfile({
  userId,
  nickname,
  avatarAsset = null,
  previousAvatarPath = null,
}) {
  if (!userId) {
    throw new Error("로그인이 필요합니다.");
  }

  const trimmedNickname = nickname.trim();

  if (!trimmedNickname || trimmedNickname.length > 20) {
    throw new Error("닉네임은 1~20자로 입력해주세요.");
  }

  let newAvatarPath = null;

  // 새로운 프로필 이미지 업로드
  if (avatarAsset) {
    const { file, mimeType, extension } = validateAvatar(avatarAsset);

    const buffer = await file.arrayBuffer();

    const uniqueName = `avatar-${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

    newAvatarPath = `${userId}/${uniqueName}`;

    const { error } = await supabase.storage.from("profile-images").upload(newAvatarPath, buffer, {
      contentType: mimeType,
      cacheControl: "3600",
      upsert: false,
    });

    if (error) throw error;
  }

  const payload = {
    nickname: trimmedNickname,
  };

  if (newAvatarPath) {
    payload.avatar_url = newAvatarPath;
  }

  // 프로필 데이터 수정
  const { data, error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("user_id", userId)
    .select("nickname, avatar_url, created_at")
    .single();

  if (error) {
    // DB 수정 실패 시 새로 업로드한 사진 정리 시도
    if (newAvatarPath) {
      const { error: cleanupError } = await supabase.storage
        .from("profile-images")
        .remove([newAvatarPath]);

      if (cleanupError) {
        console.error(cleanupError.message);
      }
    }

    throw error;
  }

  // 기존에 직접 업로드했던 프로필 사진 정리
  if (
    newAvatarPath &&
    previousAvatarPath?.startsWith(`${userId}/`) &&
    previousAvatarPath !== newAvatarPath
  ) {
    const { error: cleanupError } = await supabase.storage
      .from("profile-images")
      .remove([previousAvatarPath]);

    if (cleanupError) {
      console.error("기존 프로필 사진 정리 실패:", cleanupError.message);
    }
  }

  return data;
}
