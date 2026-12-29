import { useRouter } from "expo-router";

import Ionicons from "@expo/vector-icons/Ionicons";

import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "../constants/theme";

import { getCelestialImageSource } from "../lib/celestial/images";

const TYPE_LABELS = {
  planet: "행성",
  moon: "위성",
  star: "별",
  cluster: "성단",
  nebula: "성운",
  galaxy: "은하",
};

function Rating({ value }) {
  return (
    <View style={styles.rating} accessible accessibilityLabel={`천문 추천도 ${value}점, 5점 만점`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Ionicons
          key={index}
          name={index < value ? "star" : "star-outline"}
          size={13}
          color={index < value ? COLORS.primary : COLORS.textInactive}
        />
      ))}
    </View>
  );
}

function HighlightCard({ object, onPress }) {
  const name = object.catalog_name?.trim() || object.name_en || object.name_ko || "-";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name} 상세 정보`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Image source={getCelestialImageSource(object)} style={styles.image} resizeMode="cover" />

      <View style={styles.cardContent}>
        <Text style={styles.objectName} numberOfLines={1}>
          {name}
        </Text>

        <Text style={styles.objectDescription} numberOfLines={1}>
          {object.name_ko || "-"}
          {" · "}
          {TYPE_LABELS[object.type] || object.typeLabel}
        </Text>

        <Rating value={object.rating} />

        <View style={styles.timeRow}>
          <Ionicons name="time-outline" size={13} color={COLORS.textMuted} />

          <Text style={styles.time}>{object.timeLabel || "-"}</Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={16} color={COLORS.textInactive} />
    </Pressable>
  );
}

export default function TonightHighlights({ sky }) {
  const router = useRouter();

  const highlights = sky?.highlights || [];

  const hasWeather = sky?.source === "live" && Boolean(sky?.forecastHours?.length);

  const poorWeather = hasWeather && sky?.observationCondition?.score <= 2;

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>오늘 밤</Text>

      <Text style={styles.title}>Tonight's Highlights</Text>

      <View style={styles.headerRow}>
        <Text style={styles.description}>오늘 관측하기 좋은 천체</Text>

        <Pressable
          onPress={() => router.push("/explore")}
          accessibilityRole="button"
          style={styles.exploreButton}
        >
          <Text style={styles.exploreText}>모두 보기</Text>

          <Ionicons name="arrow-forward" size={13} color={COLORS.primary} />
        </Pressable>
      </View>

      {!hasWeather && (
        <Text style={styles.weatherNotice}>기상 정보가 없어 천문 조건만으로 추천합니다.</Text>
      )}

      {poorWeather && (
        <Text style={styles.weatherNotice}>
          현재 기상 조건이 좋지 않습니다. 실제 관측 가능 여부를 확인해주세요.
        </Text>
      )}

      {sky?.highlightsStatus !== "ready" ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>추천 천체를 불러오지 못했습니다.</Text>

          <Text style={styles.emptyText}>새로고침 후 다시 확인해주세요.</Text>
        </View>
      ) : highlights.length === 0 ? (
        <View style={styles.emptyBox}>
          <Ionicons name="telescope-outline" size={26} color={COLORS.textMuted} />

          <Text style={styles.emptyText}>오늘 밤 추천할 수 있는 천체가 없습니다.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {highlights.map(object => (
            <HighlightCard
              key={object.id}
              object={object}
              onPress={() =>
                router.push({
                  pathname: "/objects/[id]",
                  params: {
                    id: String(object.id),
                  },
                })
              }
            />
          ))}
        </View>
      )}

      <Text style={styles.source}>
        별점은 천문 조건 기준이며, 기상 정보가 있으면 추천 순위와 관측 시간에 반영됩니다. · KST
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 28,
  },
  eyebrow: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "600",
    marginBottom: 6,
  },
  title: {
    fontSize: 23,
    fontWeight: "700",
    color: COLORS.text,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 4,
    marginBottom: 10,
  },
  description: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  exploreButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 40,
  },
  exploreText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "600",
  },
  weatherNotice: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textMuted,
    marginBottom: 12,
  },
  list: {
    gap: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: COLORS.black,
  },
  cardContent: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  objectName: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.text,
  },
  objectDescription: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  rating: {
    flexDirection: "row",
    gap: 2,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  time: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  emptyBox: {
    alignItems: "center",
    gap: 8,
    padding: 24,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
  },
  source: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.textInactive,
    marginTop: 10,
  },
});
