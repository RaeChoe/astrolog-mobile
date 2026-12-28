import { supabase } from "../supabase/client";

export async function getCelestialObjects() {
  const { data, error } = await supabase
    .from("celestial_objects")
    .select(
      `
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
    `,
    )
    .order("id");

  if (error) {
    throw error;
  }

  return data ?? [];
}
