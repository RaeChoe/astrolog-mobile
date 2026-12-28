import { useLocalSearchParams, useRouter, Link } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import Screen from "../../components/Screen";
import { COLORS } from "../../constants/theme";
import { celestialObjects } from "../../data/celestialObjects";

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

  const object = celestialObjects.find(item => String(item.id) === id);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/explore");
    }
  }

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

      {object ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Image source={object.image} style={styles.image} resizeMode="contain" />

          {object.image_credit && (
            <Link href={object.image_source} style={styles.credit}>
              {object.image_credit}
            </Link>
          )}

          <Text style={styles.catalog}>{object.catalog_name}</Text>

          <Text style={styles.title}>{object.name_en}</Text>

          <Text style={styles.nameKo}>{object.name_ko}</Text>

          <Text style={styles.description}>{object.description}</Text>

          <View style={styles.infoPanel}>
            <Text style={styles.sectionTitle}>천체 기본 정보</Text>

            <View style={styles.infoRow}>
              <Text style={styles.label}>분류</Text>
              <Text style={styles.value}>{TYPE_LABELS[object.type] || "-"}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>컬렉션</Text>
              <Text style={styles.value}>{COLLECTION_LABELS[object.collection_group] || "-"}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>카탈로그</Text>
              <Text style={styles.value}>{object.catalog_name}</Text>
            </View>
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
