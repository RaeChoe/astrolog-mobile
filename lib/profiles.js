import { supabase } from "./supabase/client";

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
