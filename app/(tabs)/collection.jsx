import { useCallback, useState } from "react";

import { useFocusEffect, useRouter } from "expo-router";

import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import Screen from "../../components/Screen";
import CollectionCard from "../../components/CollectionCard";

import { COLORS } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import { getCollectionObjects } from "../../lib/celestial/collection";

const GROUPS = [
  {
    key: "solar_system",
    title: "태양계",
  },
  {
    key: "messier",
    title: "Messier Objects",
  },
  {
    key: "star",
    title: "별",
  },
];

export default function CollectionPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>MY COLLECTION</Text>

        <Text style={styles.title}>나의 천체 도감</Text>

        <Text style={styles.description}>직접 관측한 천체로 도감을 완성해보세요.</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : !user ? (
        <View style={styles.empty}>
          <Ionicons name="lock-closed-outline" size={40} color={COLORS.primary} />

          <Text style={styles.emptyTitle}>로그인이 필요합니다</Text>

          <Text style={styles.description}>로그인하고 나만의 천체 도감을 완성해보세요.</Text>

          <Pressable
            onPress={() => router.navigate("/observatory")}
            style={styles.button}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>로그인하기</Text>
          </Pressable>
        </View>
      ) : (
        <CollectionContent key={user.id} userId={user.id} />
      )}
    </Screen>
  );
}

function CollectionContent({ userId }) {
  const router = useRouter();

  const [objects, setObjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadCollection() {
        setLoading(true);
        setError(false);

        try {
          const data = await getCollectionObjects(userId);

          if (active) {
            setObjects(data);
          }
        } catch (error) {
          console.error("천체 도감 조회 오류:", error.message);

          if (active) setError(true);
        } finally {
          if (active) setLoading(false);
        }
      }

      loadCollection();

      return () => {
        active = false;
      };
    }, [userId, retryCount]),
  );

  if (loading) {
    return <ActivityIndicator size="large" color={COLORS.primary} />;
  }

  if (error) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>도감을 불러오지 못했습니다.</Text>

        <Pressable onPress={() => setRetryCount(prev => prev + 1)} accessibilityRole="button">
          <Text style={styles.link}>다시 시도하기</Text>
        </Pressable>
      </View>
    );
  }

  const totalCount = objects.length;

  const observedCount = objects.filter(object => object.observed).length;

  const progress = totalCount > 0 ? Math.round((observedCount / totalCount) * 100) : 0;

  // 분류별 천체 그룹 생성
  const groups = GROUPS.map(group => ({
    ...group,
    objects: objects.filter(object => object.collection_group === group.key),
  }));

  // 기타 분류가 있는 경우 누락 방지
  const otherObjects = objects.filter(
    object => !GROUPS.some(group => group.key === object.collection_group),
  );

  if (otherObjects.length) {
    groups.push({
      key: "other",
      title: "기타 천체",
      objects: otherObjects,
    });
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      {/* 전체 수집 현황 */}
      <View style={styles.progressCard}>
        <Text style={styles.progressLabel}>OBJECTS OBSERVED</Text>

        <View style={styles.countRow}>
          <Text style={styles.observedCount}>{observedCount}</Text>

          <Text style={styles.totalCount}>/ {totalCount}</Text>
        </View>

        <View style={styles.progressHeader}>
          <Text style={styles.description}>전체 수집 현황</Text>

          <Text style={styles.progressValue}>{progress}%</Text>
        </View>

        <View
          style={styles.progressTrack}
          accessibilityRole="progressbar"
          accessibilityLabel="천체 수집률"
          accessibilityValue={{
            min: 0,
            max: 100,
            now: progress,
          }}
        >
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>
      </View>

      {/* 천체 분류별 도감 */}
      {groups.map(group => {
        if (!group.objects.length) return null;

        const groupObserved = group.objects.filter(object => object.observed).length;

        return (
          <View key={group.key} style={styles.group}>
            <View style={styles.groupHeader}>
              <View style={styles.groupTitleArea}>
                <Text style={styles.groupTitle}>{group.title}</Text>

                <Text style={styles.description}>{groupObserved}개 관측 완료</Text>
              </View>

              <Text style={styles.groupCount}>
                {groupObserved}

                <Text style={styles.groupTotal}>
                  {" / "}
                  {group.objects.length}
                </Text>
              </Text>
            </View>

            <View style={styles.grid}>
              {group.objects.map(object => (
                <CollectionCard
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
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    gap: 8,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  title: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: "bold",
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 28,
  },

  // 전체 수집률
  progressCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 18,
    gap: 12,
  },
  progressLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1.5,
  },
  countRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  },
  observedCount: {
    color: COLORS.primary,
    fontSize: 38,
    fontWeight: "bold",
  },
  totalCount: {
    color: COLORS.textMuted,
    fontSize: 18,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressValue: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "bold",
  },
  progressTrack: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },

  // 분류별 도감
  group: {
    gap: 14,
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  groupTitleArea: {
    gap: 4,
    flexShrink: 1,
  },
  groupTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "bold",
  },
  groupCount: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
  },
  groupTotal: {
    color: COLORS.textMuted,
    fontSize: 14,
    fontWeight: "normal",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  // 로그인 및 오류 상태
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "bold",
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    minHeight: 44,
    justifyContent: "center",
  },
  buttonText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: "bold",
  },
  link: {
    color: COLORS.primary,
    fontSize: 14,
  },
});
