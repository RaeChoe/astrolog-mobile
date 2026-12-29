import { useEffect, useState } from "react";

import { useLocalSearchParams, useRouter } from "expo-router";

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import Screen from "../../components/Screen";
import ObservationForm from "../../components/ObservationForm";

import { COLORS } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";

import { getCelestialObjects } from "../../lib/celestial/objects";

import { getObservation, updateObservation } from "../../lib/observations";

import {
  validateImage,
  uploadObservationImages,
  deleteObservationImages,
} from "../../lib/observationImages";

export default function EditObservationPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const { user, loading: authLoading } = useAuth();

  const [objects, setObjects] = useState([]);
  const [observation, setObservation] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;

    let active = true;

    async function loadData() {
      setLoading(true);
      setError(false);

      try {
        const [objectData, observationData] = await Promise.all([
          getCelestialObjects(),
          getObservation(id, userId),
        ]);

        if (active) {
          setObjects(objectData);
          setObservation(observationData);
        }
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [id, userId, retryCount]);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({
        pathname: "/observations/[id]",
        params: { id },
      });
    }
  }

  async function handleSave(payload, images) {
    // 기존에 첨부했던 사진 중 유지할 사진
    const existingImages = images.filter(image => image.existing);

    // 새롭게 첨부한 사진
    const newImages = images.filter(image => !image.existing);

    // 수정 화면에서 제거된 기존 사진
    const deletedImages = observation.images.filter(
      initialImage => !existingImages.some(image => image.id === initialImage.id),
    );

    // 기존 데이터를 변경하기 전에 새 사진 검증
    newImages.forEach(validateImage);

    // 관측 기록 수정
    await updateObservation(id, userId, payload);

    let imageError = false;

    try {
      // 제거된 사진 삭제
      imageError = await deleteObservationImages({
        observationId: id,
        images: deletedImages,
      });

      // 기존 사진의 마지막 정렬 번호 계산
      const startOrder = Math.max(-1, ...existingImages.map(image => image.sort_order ?? 0)) + 1;

      // 새로운 사진 업로드
      await uploadObservationImages({
        userId,
        observationId: id,
        images: newImages,
        startOrder,
        existingCount: existingImages.length,
      });
    } catch (error) {
      console.error("관측 사진 수정 오류:", error.message);
      imageError = true;
    }

    handleBack();

    if (imageError) {
      Alert.alert(
        "일부 사진 처리 실패",
        "관측 정보는 수정되었지만 일부 사진을 처리하지 못했습니다.",
      );
    }
  }

  return (
    <Screen edges={["top", "left", "right", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable onPress={handleBack} style={styles.backButton} accessibilityRole="button">
            <Ionicons name="arrow-back" size={20} color={COLORS.text} />

            <Text style={styles.backText}>뒤로</Text>
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.eyebrow}>EDIT OBSERVATION</Text>

            <Text style={styles.title}>관측 기록 수정</Text>

            <Text style={styles.description}>기록해 둔 밤하늘의 기억을 수정해보세요.</Text>
          </View>

          {authLoading ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : !user ? (
            <View style={styles.empty}>
              <Text style={styles.description}>로그인이 필요합니다.</Text>

              <Pressable onPress={() => router.replace("/observatory")} accessibilityRole="button">
                <Text style={styles.link}>로그인하기</Text>
              </Pressable>
            </View>
          ) : loading ? (
            <ActivityIndicator size="large" color={COLORS.primary} />
          ) : error || observation?.hasImageError ? (
            <View style={styles.empty}>
              <Text style={styles.description}>관측 기록 또는 사진을 불러오지 못했습니다.</Text>

              <Pressable onPress={() => setRetryCount(prev => prev + 1)} accessibilityRole="button">
                <Text style={styles.link}>다시 시도하기</Text>
              </Pressable>
            </View>
          ) : !observation ? (
            <Text style={styles.description}>관측 기록을 찾을 수 없습니다.</Text>
          ) : (
            <ObservationForm
              key={`${userId}:${id}`}
              objects={objects}
              initialData={observation}
              onSubmit={handleSave}
              submitLabel="수정 사항 저장"
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 24,
  },
  backButton: {
    alignSelf: "flex-start",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    minHeight: 44,
  },
  backText: {
    color: COLORS.text,
    fontSize: 14,
  },
  header: {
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
    fontSize: 26,
    fontWeight: "bold",
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  empty: {
    alignItems: "center",
    gap: 16,
    paddingVertical: 24,
  },
  link: {
    color: COLORS.primary,
    fontSize: 14,
  },
});
