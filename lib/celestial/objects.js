import { supabase } from "../supabase/client";

const OBJECT_FIELDS = `
  id,
  catalog_name,
  name_en,
  name_ko,
  type,
  collection_group,
  description,
  distance,
  magnitude,
  image_url,
  external_id
`;

// 전체 천체 조회
export async function getCelestialObjects() {
  const { data, error } = await supabase
    .from("celestial_objects")
    .select(OBJECT_FIELDS)
    .order("id");

  if (error) {
    throw error;
  }

  return data ?? [];
}

// 개별 천체 조회
export async function getCelestialObject(id) {
  const { data, error } = await supabase
    .from("celestial_objects")
    .select(OBJECT_FIELDS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}
