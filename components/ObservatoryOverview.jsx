import { useCallback, useState } from "react";

import { useFocusEffect, useRouter } from "expo-router";

import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { COLORS } from "../constants/theme";

import { formatDuration, getObservatoryOverview } from "../lib/observatory";

export default function ObservatoryOverview({ userId }) {
  const router = useRouter();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadOverview() {
        setLoading(true);
        setError(false);

        try {
          const data = await getObservatoryOverview(userId);

          if (active) setOverview(data);
        } catch (error) {
          console.error("관측 통계 오류:", error.message);

          if (active) setError(true);
        } finally {
          if (active) setLoading(false);
        }
      }

      loadOverview();

      return () => {
        active = false;
      };
    }, [userId, retryCount]),
  );

  if (loading) {
    return <ActivityIndicator color={COLORS.primary} />;
  }

  if (error || !overview) {
    return (
      <View style={styles.empty}>
        <Text style={styles.description}>관측 통계를 불러오지 못했습니다.</Text>

        <Pressable onPress={() => setRetryCount(prev => prev + 1)} accessibilityRole="button">
          <Text style={styles.link}>다시 시도하기</Text>
        </Pressable>
      </View>
    );
  }

  const stats = [
    {
      label: "총 관측 횟수",
      icon: "book-outline",
      value: `${overview.totalObservations}회`,
    },
    {
      label: "관측한 천체",
      icon: "planet-outline",
      value: `${overview.observedObjects} / ${overview.totalObjects}`,
    },
    {
      label: "관심 천체",
      icon: "star-outline",
      value: `${overview.favoriteCount}개`,
    },
    {
      label: "총 관측 시간",
      icon: "time-outline",
      value: formatDuration(overview.totalMinutes),
    },
    {
      label: "평균 만족도",
      icon: "star-half-outline",
      value: overview.averageRating !== null ? `${overview.averageRating.toFixed(1)} / 5` : "-",
    },
    {
      label: "올해 관측",
      icon: "calendar-outline",
      value: `${overview.yearlyObservations}회`,
    },
  ];

  const maxMonthlyCount = Math.max(1, ...overview.monthlyObservations.map(month => month.count));

  return (
    <View style={styles.container}>
      {/* 관측 통계 */}
      <Text style={styles.sectionTitle}>나의 관측 통계</Text>

      <View style={styles.grid}>
        {stats.map(stat => (
          <View key={stat.label} style={styles.statCard}>
            <View style={styles.statHeader}>
              <Ionicons name={stat.icon} size={16} color={COLORS.primary} />

              <Text style={styles.label}>{stat.label}</Text>
            </View>

            <Text style={styles.statValue}>{stat.value}</Text>
          </View>
        ))}
      </View>

      {/* 도감 진행률 */}
      <View style={styles.panel}>
        <View style={styles.row}>
          <Text style={styles.panelTitle}>천체 도감 진행률</Text>

          <Text style={styles.highlight}>{overview.collectionProgress}%</Text>
        </View>

        <View
          style={styles.progressTrack}
          accessibilityRole="progressbar"
          accessibilityLabel="천체 도감 진행률"
          accessibilityValue={{
            min: 0,
            max: 100,
            now: overview.collectionProgress,
          }}
        >
          <View
            style={[
              styles.progressBar,
              {
                width: `${overview.collectionProgress}%`,
              },
            ]}
          />
        </View>

        <View style={styles.row}>
          <Text style={styles.description}>
            {overview.observedObjects} / {overview.totalObjects}개
          </Text>

          <Pressable onPress={() => router.navigate("/collection")} accessibilityRole="button">
            <Text style={styles.link}>도감 보기 →</Text>
          </Pressable>
        </View>
      </View>

      {/* 월별 관측 기록 */}
      <View style={styles.row}>
        <Text style={styles.sectionTitle}>월별 관측 기록</Text>

        <Text style={styles.description}>{overview.year}</Text>
      </View>

      <View style={styles.panel}>
        <View style={styles.chart}>
          {overview.monthlyObservations.map(month => {
            const height = month.count > 0 ? Math.max(6, (month.count / maxMonthlyCount) * 84) : 3;

            return (
              <View
                key={month.month}
                style={styles.chartColumn}
                accessible
                accessibilityLabel={`${month.month}월 ${month.count}회`}
              >
                <View style={styles.barArea}>
                  {month.count > 0 && <Text style={styles.barCount}>{month.count}</Text>}

                  <View
                    style={[
                      styles.monthBar,
                      {
                        height,
                        backgroundColor: month.count > 0 ? COLORS.primary : COLORS.border,
                      },
                    ]}
                  />
                </View>

                <Text
                  style={[
                    styles.monthLabel,
                    month.month === overview.currentMonth && styles.currentMonth,
                  ]}
                >
                  {month.month}
                </Text>
              </View>
            );
          })}
        </View>

        {!overview.yearlyObservations && (
          <Text style={styles.description}>아직 올해의 관측 기록이 없습니다.</Text>
        )}
      </View>

      {/* 최근 관측 기록 */}
      <View style={styles.row}>
        <Text style={styles.sectionTitle}>최근 관측 기록</Text>

        <Pressable onPress={() => router.navigate("/observations")} accessibilityRole="button">
          <Text style={styles.link}>전체 보기 →</Text>
        </Pressable>
      </View>

      {overview.recentObservations.length ? (
        overview.recentObservations.map(record => {
          const object = record.celestial_objects;

          return (
            <Pressable
              key={record.id}
              onPress={() =>
                router.push({
                  pathname: "/observations/[id]",
                  params: {
                    id: String(record.id),
                  },
                })
              }
              style={({ pressed }) => [styles.recentCard, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
            >
              <Image
                source={{ uri: record.thumbnail }}
                style={styles.thumbnail}
                resizeMode="cover"
              />

              <View style={styles.recentInfo}>
                <Text style={styles.recentTitle} numberOfLines={1}>
                  {object?.catalog_name || object?.name_en || object?.name_ko || "-"}
                </Text>

                <Text style={styles.description} numberOfLines={1}>
                  {new Date(record.observed_at).toLocaleDateString("ko-KR")}

                  {record.location_name ? ` · ${record.location_name}` : ""}
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={16} color={COLORS.textInactive} />
            </Pressable>
          );
        })
      ) : (
        <View style={styles.empty}>
          <Text style={styles.description}>아직 관측 기록이 없습니다.</Text>

          <Pressable onPress={() => router.push("/observations/new")} accessibilityRole="button">
            <Text style={styles.link}>첫 관측 기록 작성하기</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  statCard: {
    width: "48.5%",
    padding: 12,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    gap: 10,
  },
  statHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  statValue: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "bold",
  },
  panel: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  panelTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  highlight: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: "bold",
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  link: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
  },

  // 도감 진행률
  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.border,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },

  // 월별 차트
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  chartColumn: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  barArea: {
    height: 110,
    width: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
  },
  monthBar: {
    width: "70%",
    borderRadius: 3,
  },
  barCount: {
    color: COLORS.textSecondary,
    fontSize: 9,
  },
  monthLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  currentMonth: {
    color: COLORS.primary,
    fontWeight: "bold",
  },

  // 최근 관측 기록
  recentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
  },
  thumbnail: {
    width: 52,
    height: 52,
    borderRadius: 8,
    backgroundColor: COLORS.black,
  },
  recentInfo: {
    flex: 1,
    gap: 4,
  },
  recentTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "bold",
  },
  empty: {
    alignItems: "center",
    padding: 20,
    gap: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
  },
});
