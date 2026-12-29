import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { COLORS } from "../constants/theme";
import { getCelestialImageSource } from "../lib/celestial/images";

export default function CollectionCard({ object, onPress }) {
  const displayName =
    object.collection_group === "messier"
      ? object.catalog_name || object.name_en
      : object.name_en || object.catalog_name;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${object.name_ko}, ${object.observed ? "관측 완료" : "미관측"}`}
      style={({ pressed }) => [
        styles.card,
        object.observed && styles.observedCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.imageContainer}>
        <Image
          source={getCelestialImageSource(object)}
          resizeMode="cover"
          style={[styles.image, !object.observed && styles.unobservedImage]}
        />

        {object.observed ? (
          <View style={styles.checkBadge}>
            <Ionicons name="checkmark" size={14} color={COLORS.background} />
          </View>
        ) : (
          <View style={styles.lockOverlay}>
            <Ionicons name="lock-closed-outline" size={16} color={COLORS.textMuted} />
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {displayName || object.name_ko}
        </Text>

        <Text style={styles.nameKo} numberOfLines={1}>
          {object.name_ko}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "31%",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    overflow: "hidden",
  },
  observedCard: {
    borderColor: COLORS.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  imageContainer: {
    position: "relative",
    height: 80,
    backgroundColor: COLORS.black,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  unobservedImage: {
    opacity: 0.3,
  },
  checkBadge: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  lockOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 8,
    gap: 3,
  },
  name: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "bold",
  },
  nameKo: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
});
