import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "../constants/theme";
import { getCelestialImageSource } from "../lib/celestial/images";

export default function CelestialCard({ object, onPress }) {
  const displayName =
    object.catalog_name?.trim() || object.name_en?.trim() || object.name_ko || "-";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${object.name_ko || displayName} 상세 정보`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <Image source={getCelestialImageSource(object)} style={styles.image} resizeMode="cover" />

      <View style={styles.content}>
        <Text style={styles.name}>{displayName}</Text>

        <Text style={styles.nameKo}>{object.name_ko || "-"}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    maxWidth: "50%",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  cardPressed: {
    opacity: 0.7,
  },
  image: {
    width: "100%",
    height: 150,
    backgroundColor: COLORS.black,
  },
  content: {
    padding: 12,
    gap: 4,
  },
  name: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "bold",
  },
  nameKo: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
});
