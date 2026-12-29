import { supabase } from "../supabase/client";

// 특정 천체의 즐겨찾기 여부 조회
export async function getFavoriteStatus(userId, objectId) {
  if (!userId || !objectId) return false;

  const { data, error } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", userId)
    .eq("celestial_object_id", objectId)
    .maybeSingle();

  if (error) throw error;

  return Boolean(data);
}

// 관심 천체 추가
export async function addFavorite(userId, objectId) {
  if (!userId || !objectId) {
    throw new Error("사용자 또는 천체 정보가 없습니다.");
  }

  const { error } = await supabase.from("favorites").insert({
    user_id: userId,
    celestial_object_id: objectId,
  });

  if (error) throw error;
}

// 관심 천체 해제
export async function removeFavorite(userId, objectId) {
  if (!userId || !objectId) {
    throw new Error("사용자 또는 천체 정보가 없습니다.");
  }

  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("celestial_object_id", objectId);

  if (error) throw error;
}

// 자신의 관심 천체 목록 조회
export async function getFavorites(userId) {
  if (!userId) return [];

  const { data, error } = await supabase
    .from("favorites")
    .select(
      `
      id,
      celestial_object_id,
      created_at,

      celestial_objects (
        id,
        catalog_name,
        name_en,
        name_ko,
        type,
        collection_group,
        image_url,
        external_id
      )
    `,
    )
    .eq("user_id", userId)
    .order("created_at", {
      ascending: false,
    });

  if (error) throw error;

  return (data ?? []).filter(favorite => Boolean(favorite.celestial_objects));
}
