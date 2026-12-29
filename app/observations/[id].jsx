import { useCallback, useRef, useState } from "react";

import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";

import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  Alert,
  BackHandler,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import Screen from "../../components/Screen";

import { COLORS } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";

import { getObservation, deleteObservation, EQUIPMENT_LABELS } from "../../lib/observations";

export default function ObservationDetailPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user, loading } = useAuth();

  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);

  function handleBack() {
    if (deletingRef.current) return;

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/observations");
    }
  }

  function handleDelete() {
    if (deletingRef.current || !user) return;

    Alert.alert(
      "관측 기록 삭제",
      "이 관측 기록을 삭제할까요?\n첨부한 사진도 함께 삭제되며 복구할 수 없습니다.",
      [
        {
          text: "취소",
          style: "cancel",
        },
        {
          text: "삭제",
          style: "destructive",
          onPress: executeDelete,
        },
      ],
      {
        cancelable: true,
      },
    );
  }

  async function executeDelete() {
    if (deletingRef.current || !user) return;

    deletingRef.current = true;
    setDeleting(true);

    try {
      const result = await deleteObservation(id, user.id);

      router.dismissTo("/observations");

      if (result.cleanupFailed) {
        Alert.alert(
          "관측 기록 삭제 완료",
          "기록은 삭제되었지만 일부 사진 파일을 정리하지 못했습니다.",
        );
      }
    } catch (error) {
      console.error("관측 기록 삭제 오류:", error.message);

      Alert.alert("삭제 실패", "관측 기록을 삭제하지 못했습니다. 다시 시도해주세요.");
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => deletingRef.current,
      );

      return () => subscription.remove();
    }, []),
  );

  return (
    <Screen edges={["top", "left", "right", "bottom"]}>
      {/* 상단 뒤로가기 */}
      <View style={styles.navigation}>
        <Pressable
          onPress={handleBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="관측 기록 목록으로 돌아가기"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />

          <Text style={styles.backText}>관측 기록</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : !user ? (
        <View style={styles.empty}>
          <Text style={styles.description}>로그인이 필요합니다.</Text>

          <Pressable onPress={() => router.replace("/observatory")} accessibilityRole="button">
            <Text style={styles.link}>로그인하기</Text>
          </Pressable>
        </View>
      ) : (
        <ObservationDetail
          key={`${user.id}:${id}`}
          id={id}
          userId={user.id}
          deleting={deleting}
          onDelete={handleDelete}
        />
      )}
    </Screen>
  );
}

function ObservationDetail({ id, userId, deleting, onDelete }) {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [observation, setObservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadObservation() {
        setLoading(true);
        setError(false);
        setObservation(null);

        try {
          const data = await getObservation(id, userId);

          if (active) {
            setObservation(data);
          }
        } catch {
          if (active) {
            setError(true);
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadObservation();

      return () => {
        active = false;
      };
    }, [id, userId, retryCount]),
  );

  if (loading) {
    return <ActivityIndicator size="large" color={COLORS.primary} />;
  }

  if (error) {
    return (
      <View style={styles.empty}>
        <Text style={styles.description}>관측 기록을 불러오지 못했습니다.</Text>

        <Pressable onPress={() => setRetryCount(prev => prev + 1)} accessibilityRole="button">
          <Text style={styles.link}>다시 시도하기</Text>
        </Pressable>
      </View>
    );
  }

  if (!observation) {
    return (
      <View style={styles.empty}>
        <Text style={styles.description}>관측 기록을 찾을 수 없습니다.</Text>
      </View>
    );
  }

  const object = observation.celestial_objects;

  const photos = observation.images;

  const equipment = EQUIPMENT_LABELS[observation.equipment] || observation.equipment || "-";

  const rating = Math.max(0, Math.min(5, Math.floor(Number(observation.rating) || 0)));

  const infoItems = [
    {
      label: "관측 일시",
      value: new Date(observation.observed_at).toLocaleString("ko-KR"),
    },
    {
      label: "관측 장소",
      value: observation.location_name || "-",
    },
    {
      label: "관측 장비",
      value: equipment,
    },
    {
      label: "장비 상세",
      value: observation.equipment_detail || "-",
    },
    {
      label: "관측 시간",
      value: observation.duration_minutes != null ? `${observation.duration_minutes}분` : "-",
    },
    {
      label: "만족도",
      value: "★".repeat(rating) + "☆".repeat(5 - rating),
    },
  ];

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* 관측 천체 제목 */}
      <View style={styles.header}>
        <Text style={styles.eyebrow}>{object?.catalog_name || "OBSERVATION"}</Text>

        <Text style={styles.title}>
          {object?.name_en || object?.catalog_name || object?.name_ko || "Unknown Object"}
        </Text>

        <Text style={styles.nameKo}>{object?.name_ko}</Text>

        <View style={styles.actionRow}>
          {/* 수정 버튼 */}
          <Pressable
            disabled={deleting}
            onPress={() =>
              router.push({
                pathname: "/observations/edit",
                params: { id },
              })
            }
            style={({ pressed }) => [
              styles.editButton,
              (pressed || deleting) && styles.actionPressed,
            ]}
            accessibilityRole="button"
          >
            <Ionicons name="pencil-outline" size={16} color={COLORS.primary} />

            <Text style={styles.editButtonText}>수정</Text>
          </Pressable>

          {/* 삭제 버튼 */}
          <Pressable
            disabled={deleting}
            onPress={onDelete}
            style={({ pressed }) => [styles.editButton, pressed && styles.actionPressed]}
            accessibilityRole="button"
            accessibilityLabel="관측 기록 삭제"
            accessibilityState={{ disabled: deleting }}
          >
            {deleting ? (
              <ActivityIndicator size="small" color="#F87171" />
            ) : (
              <Ionicons name="trash-outline" size={16} color="#F87171" />
            )}

            <Text style={styles.deleteButtonText}>{deleting ? "삭제 중..." : "삭제"}</Text>
          </Pressable>
        </View>
      </View>

      {/* 관측 사진 갤러리 */}
      {photos.length > 0 && (
        <View style={styles.gallery}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>관측 사진</Text>

            <Text style={styles.description}>{photos.length}장</Text>
          </View>

          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={photos.length > 1}
            style={styles.photoList}
          >
            {photos.map((photo, index) => (
              <Image
                key={photo.id}
                source={{ uri: photo.signedUrl }}
                style={[styles.photo, { width: width - 40 }]}
                resizeMode="contain"
                accessibilityLabel={`관측 사진 ${index + 1}`}
              />
            ))}
          </ScrollView>

          {photos.length > 1 && <Text style={styles.photoHint}>좌우로 밀어서 사진 보기</Text>}
        </View>
      )}

      {observation.hasImageError && (
        <Text style={styles.warning}>관측 사진 일부를 불러오지 못했습니다.</Text>
      )}

      {/* 상세 정보 */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>관측 정보</Text>

        {infoItems.map(item => (
          <View key={item.label} style={styles.infoRow}>
            <Text style={styles.label}>{item.label}</Text>

            <Text style={[styles.value, item.label === "만족도" && styles.stars]}>
              {item.value}
            </Text>
          </View>
        ))}
      </View>

      {/* 관측 메모 */}
      <View style={styles.card}>
        <Text style={styles.eyebrow}>OBSERVATION NOTE</Text>

        <Text style={styles.note}>{observation.note || "남겨진 관측 메모가 없습니다."}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  navigation: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  backButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
  },
  backText: {
    color: COLORS.text,
    fontSize: 14,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 24,
  },
  header: {
    gap: 10,
    marginTop: 8,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  title: {
    color: COLORS.text,
    fontSize: 36,
    fontWeight: "bold",
  },
  nameKo: {
    color: COLORS.textSecondary,
    fontSize: 18,
  },
  gallery: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "bold",
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  photoList: {
    borderRadius: 12,
    backgroundColor: COLORS.black,
    overflow: "hidden",
  },
  photo: {
    aspectRatio: 4 / 3,
    backgroundColor: COLORS.black,
  },
  photoHint: {
    color: COLORS.textInactive,
    fontSize: 12,
    textAlign: "center",
  },
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  value: {
    flex: 1,
    color: COLORS.text,
    textAlign: "right",
    fontSize: 13,
    fontWeight: "500",
  },
  stars: {
    color: COLORS.primary,
    letterSpacing: 1,
  },
  note: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 24,
  },
  warning: {
    color: "#FBBF24",
    fontSize: 12,
  },
  empty: {
    alignItems: "center",
    padding: 24,
    gap: 12,
  },
  link: {
    color: COLORS.primary,
    fontSize: 14,
    paddingVertical: 10,
  },

  editButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
  },
  editButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  actionPressed: {
    opacity: 0.6,
  },
  deleteButtonText: {
    color: "#F87171",
    fontSize: 13,
    fontWeight: "600",
  },
});
