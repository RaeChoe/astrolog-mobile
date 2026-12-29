import { useCallback, useState } from "react";

import { useFocusEffect, useRouter } from "expo-router";

import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { COLORS } from "../constants/theme";

import { getFavorites } from "../lib/celestial/favorites";
import { getCelestialImageSource } from "../lib/celestial/images";

export default function FavoriteList({ userId }) {
  const router = useRouter();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(useCallback(() => measureFavorites(), [userId, retryCount]));

  function measureFavorites() {
    let active = true;

    async function loadFavorites() {
      setLoading(true);
      setError(false);

      try {
        const data = await getFavorites(userId);

        if (active) setFavorites(data);
      } catch (error) {
        console.error("관심 천체 조회 오류:", error.message);

        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFavorites();

    return () => {
      active = false;
    };
  }

  const visibleFavorites = showAll ? favorites : favorites.slice(0, 4);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="star-outline" size={20} color={COLORS.primary} />

          <Text style={styles.title}>관심 천체</Text>
        </View>

        {!loading && !error && <Text style={styles.description}>{favorites.length}개</Text>}
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} />
      ) : error ? (
        <View style={styles.empty}>
          <Text style={styles.description}>관심 천체를 불러오지 못했습니다.</Text>

          <Pressable onPress={() => setRetryCount(prev => prev + 1)} accessibilityRole="button">
            <Text style={styles.link}>다시 시도하기</Text>
          </Pressable>
        </View>
      ) : !favorites.length ? (
        <View style={styles.empty}>
          <Ionicons name="star-outline" size={28} color={COLORS.textInactive} />

          <Text style={styles.description}>아직 관심 천체가 없습니다.</Text>

          <Pressable onPress={() => router.navigate("/explore")} accessibilityRole="button">
            <Text style={styles.link}>천체 탐색하기</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {visibleFavorites.map(favorite => {
            const object = favorite.celestial_objects;

            return (
              <Pressable
                key={favorite.id}
                onPress={() =>
                  router.push({
                    pathname: "/objects/[id]",
                    params: {
                      id: String(object.id),
                    },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`${object.name_ko} 상세보기`}
                style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}
              >
                <Image
                  source={getCelestialImageSource(object)}
                  style={styles.image}
                  resizeMode="cover"
                />

                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={1}>
                    {object.catalog_name || object.name_en || object.name_ko}
                  </Text>

                  <Text style={styles.description} numberOfLines={1}>
                    {object.name_ko}
                  </Text>
                </View>

                <Ionicons name="star" size={16} color={COLORS.primary} />

                <Ionicons name="chevron-forward" size={16} color={COLORS.textInactive} />
              </Pressable>
            );
          })}

          {favorites.length > 4 && (
            <Pressable
              onPress={() => setShowAll(prev => !prev)}
              style={styles.moreButton}
              accessibilityRole="button"
              accessibilityState={{ expanded: showAll }}
            >
              <Text style={styles.link}>{showAll ? "접기" : "모두 보기"}</Text>

              <Ionicons
                name={showAll ? "chevron-up" : "chevron-down"}
                size={16}
                color={COLORS.primary}
              />
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 10,
  },
  image: {
    width: 52,
    height: 52,
    borderRadius: 8,
    backgroundColor: COLORS.black,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "bold",
  },
  empty: {
    alignItems: "center",
    padding: 24,
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  link: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  moreButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
});
