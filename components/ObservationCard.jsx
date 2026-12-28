import { Image, StyleSheet, Text, View, Pressable } from "react-native";

import { COLORS } from "../constants/theme";
import { EQUIPMENT_LABELS } from "../lib/observations";

export default function ObservationCard({ observation, onPress }) {
  const object = observation.celestial_objects;

  const date = new Date(observation.observed_at);

  const day = String(date.getDate()).padStart(2, "0");

  const month = new Intl.DateTimeFormat("en-US", {
    month: "short",
  })
    .format(date)
    .toUpperCase();

  const title = object?.catalog_name || object?.name_en || object?.name_ko || "Unknown Object";

  const equipment = EQUIPMENT_LABELS[observation.equipment] || observation.equipment || "-";

  const rating = Math.max(0, Math.min(5, Math.floor(Number(observation.rating) || 0)));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.main}>
        {/* 관측 날짜 */}
        <View style={styles.date}>
          <Text style={styles.day}>{day}</Text>
          <Text style={styles.month}>{month}</Text>
        </View>

        {/* 대표 사진 */}
        <Image
          source={{ uri: observation.thumbnail }}
          style={styles.thumbnail}
          resizeMode="cover"
          accessibilityLabel={`${title} 관측 이미지`}
        />

        {/* 관측 정보 */}
        <View style={styles.info}>
          <Text style={styles.title}>{title}</Text>

          {!!object?.name_ko && <Text style={styles.nameKo}>{object.name_ko}</Text>}

          {!!observation.location_name && (
            <Text style={styles.meta} numberOfLines={1}>
              {observation.location_name}
            </Text>
          )}

          <Text style={styles.meta}>
            {equipment}
            {observation.imageCount > 0 ? ` · 사진 ${observation.imageCount}장` : ""}
          </Text>

          <Text style={styles.stars}>
            {"★".repeat(rating)}
            {"☆".repeat(5 - rating)}
          </Text>
        </View>
      </View>

      {!!observation.note && (
        <View style={styles.noteContainer}>
          <Text style={styles.note} numberOfLines={2}>
            {observation.note}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  main: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  date: {
    width: 32,
    alignItems: "center",
    gap: 2,
  },
  day: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "bold",
  },
  month: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "bold",
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "bold",
  },
  nameKo: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  meta: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  stars: {
    color: COLORS.primary,
    fontSize: 14,
    letterSpacing: 1,
  },
  noteContainer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
  },
  note: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  pressed: {
    opacity: 0.7,
  },
});
