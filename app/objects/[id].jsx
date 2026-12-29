import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter, Link } from "expo-router";

import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";

import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Screen from "../../components/Screen";
import FavoriteButton from "../../components/FavoriteButton";
import CurrentObservation from "../../components/CurrentObservation";

import { COLORS } from "../../constants/theme";
import { getCelestialObject } from "../../lib/celestial/objects";
import { getCelestialImageSource, SIRIUS_CREDIT } from "../../lib/celestial/images";

const TYPE_LABELS = {
  planet: "행성",
  moon: "위성",
  star: "별",
  cluster: "성단",
  nebula: "성운",
  galaxy: "은하",
};

const COLLECTION_LABELS = {
  solar_system: "Solar System",
  messier: "Messier Objects",
  star: "Stars",
};

export default function ObjectDetailPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [object, setObject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadObject() {
      setLoading(true);
      setError(false);
      setObject(null);

      try {
        const data = await getCelestialObject(id);

        if (active) {
          setObject(data);
        }
      } catch (error) {
        console.error("천체 상세 조회 오류:", error);

        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadObject();

    return () => {
      active = false;
    };
  }, [id, retryCount]);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/explore");
    }
  }

  const backButton = (
    <Pressable
      style={styles.backButton}
      onPress={handleBack}
      accessibilityRole="button"
      accessibilityLabel="뒤로 가기"
    >
      <Ionicons name="arrow-back" size={20} color={COLORS.text} />

      <Text style={styles.backText}>뒤로</Text>
    </Pressable>
  );

  const infoItems = object
    ? [
        {
          label: "분류",
          value: TYPE_LABELS[object.type],
        },
        {
          label: "컬렉션",
          value: COLLECTION_LABELS[object.collection_group],
        },
        {
          label: "카탈로그",
          value: object.catalog_name,
        },
        {
          label: "거리",
          value: object.distance,
        },
        {
          label: "겉보기 등급",
          value: object.magnitude,
        },
      ]
    : [];

  return (
    <Screen edges={["top", "left", "right", "bottom"]}>
      {loading || error || !object ? (
        <>
          <View style={styles.normalHeader}>{backButton}</View>

          <View style={styles.empty}>
            {loading ? (
              <ActivityIndicator size="large" color={COLORS.primary} />
            ) : error ? (
              <>
                <Text style={styles.description}>천체 정보를 불러오지 못했습니다.</Text>

                <Pressable
                  onPress={() => setRetryCount(prev => prev + 1)}
                  accessibilityRole="button"
                >
                  <Text style={styles.retryText}>다시 시도하기</Text>
                </Pressable>
              </>
            ) : (
              <Text style={styles.description}>천체를 찾을 수 없습니다.</Text>
            )}
          </View>
        </>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* 천체 배경 이미지 영역 */}
          <View style={styles.hero}>
            <Image
              source={getCelestialImageSource(object, "detail")}
              style={styles.heroImage}
              resizeMode="cover"
            />

            {/* 그라데이션 오버레이 */}
            <LinearGradient
              colors={[
                "rgba(8, 11, 22, 0.3)",
                "rgba(8, 11, 22, 0)",
                "rgba(8, 11, 22, 0.5)",
                COLORS.background,
              ]}
              locations={[0, 0.25, 0.6, 0.95]}
              style={styles.heroGradient}
              pointerEvents="none"
            />

            {/* 뒤로 가기 */}
            <View style={styles.heroHeader}>{backButton}</View>

            {/* 천체 이름 */}
            <View style={styles.heroContent}>
              <Text style={styles.catalog}>
                {object.catalog_name?.trim() || "CELESTIAL OBJECT"}
              </Text>

              <Text style={styles.title}>
                {object.name_en || object.catalog_name || object.name_ko}
              </Text>

              <Text style={styles.nameKo}>{object.name_ko}</Text>
            </View>
          </View>

          {/* 본문 영역 */}
          <View style={styles.content}>
            {object.external_id === "sirius" && (
              <Link href={SIRIUS_CREDIT.url} style={styles.credit}>
                {SIRIUS_CREDIT.text}
              </Link>
            )}

            <Text style={styles.description}>{object.description}</Text>

            <View style={styles.actionRow}>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/observations/new",
                    params: {
                      object: String(object.id),
                    },
                  })
                }
                style={styles.recordButton}
                accessibilityRole="button"
              >
                <Ionicons name="book-outline" size={18} color={COLORS.background} />

                <Text style={styles.recordButtonText}>관측 기록하기</Text>
              </Pressable>

              <FavoriteButton objectId={object.id} />
            </View>

            <View style={styles.infoPanel}>
              <Text style={styles.sectionTitle}>천체 기본 정보</Text>

              {infoItems.map(item => (
                <View key={item.label} style={styles.infoRow}>
                  <Text style={styles.label}>{item.label}</Text>

                  <Text style={styles.value}>{item.value ?? "-"}</Text>
                </View>
              ))}
            </View>

            <CurrentObservation externalId={object.external_id} />
          </View>
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
  },

  // Hero 영역
  hero: {
    position: "relative",
    width: "100%",
    minHeight: 380,
    justifyContent: "flex-end",
    backgroundColor: COLORS.background,
    overflow: "hidden",
  },
  heroImage: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  heroHeader: {
    position: "absolute",
    top: 16,
    left: 20,
    zIndex: 2,
  },
  heroContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    zIndex: 1,
  },
  heroGradient: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },

  // 뒤로가기
  normalHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: "flex-start",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(8, 11, 22, 0.7)",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backText: {
    fontSize: 14,
    color: COLORS.text,
  },

  // 천체 이름
  catalog: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1.5,
  },
  title: {
    color: COLORS.text,
    fontSize: 38,
    fontWeight: "bold",
    marginTop: 8,
  },
  nameKo: {
    color: COLORS.textSecondary,
    fontSize: 21,
    marginTop: 6,
  },

  // 본문
  content: {
    paddingHorizontal: 20,
  },
  credit: {
    color: COLORS.textMuted,
    fontSize: 10,
    lineHeight: 15,
    marginBottom: 12,
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 15,
    lineHeight: 24,
    marginTop: 8,
  },

  // 기본 정보 패널
  infoPanel: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    gap: 12,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  value: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "500",
    flexShrink: 1,
    textAlign: "right",
  },

  // 로딩 및 오류 상태
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  retryText: {
    color: COLORS.primary,
    fontSize: 14,
    marginTop: 20,
  },

  recordButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 10,
    gap: 8,
  },
  recordButtonText: {
    color: "#080B16",
    fontSize: 14,
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
  },
});
