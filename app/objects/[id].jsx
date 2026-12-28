import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter, Link } from "expo-router";

import Ionicons from "@expo/vector-icons/Ionicons";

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
      <Pressable
        style={styles.backButton}
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="뒤로 가기"
      >
        <Ionicons name="arrow-back" size={22} color={COLORS.text} />

        <Text style={styles.backText}>뒤로</Text>
      </Pressable>

      {loading ? (
        <View style={styles.empty}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : error ? (
        <View style={styles.empty}>
          <Text style={styles.description}>천체 정보를 불러오지 못했습니다.</Text>

          <Pressable onPress={() => setRetryCount(prev => prev + 1)} accessibilityRole="button">
            <Text style={styles.catalog}>다시 시도하기</Text>
          </Pressable>
        </View>
      ) : object ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Image
            source={getCelestialImageSource(object, "detail")}
            style={styles.image}
            resizeMode="contain"
          />

          {object.external_id === "sirius" && (
            <Link href={SIRIUS_CREDIT.url} style={styles.credit}>
              {SIRIUS_CREDIT.text}
            </Link>
          )}

          <Text style={styles.catalog}>{object.catalog_name}</Text>

          <Text style={styles.title}>{object.name_en}</Text>

          <Text style={styles.nameKo}>{object.name_ko}</Text>

          <Text style={styles.description}>{object.description}</Text>

          <View style={styles.infoPanel}>
            <Text style={styles.sectionTitle}>천체 기본 정보</Text>

            {infoItems.map(item => (
              <View key={item.label} style={styles.infoRow}>
                <Text style={styles.label}>{item.label}</Text>

                <Text style={styles.value}>{item.value ?? "-"}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.title}>천체를 찾을 수 없습니다.</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backText: {
    fontSize: 15,
    color: COLORS.text,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  image: {
    width: "100%",
    height: 260,
    backgroundColor: COLORS.black,
    borderRadius: 16,
  },
  credit: {
    color: COLORS.textMuted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 8,
  },
  catalog: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "bold",
    marginTop: 24,
  },
  title: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: "bold",
    marginTop: 8,
  },
  nameKo: {
    color: COLORS.textSecondary,
    fontSize: 20,
    marginTop: 6,
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 15,
    lineHeight: 24,
    marginTop: 20,
  },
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
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
});
