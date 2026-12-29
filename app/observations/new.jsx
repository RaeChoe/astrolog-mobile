import { useEffect, useState } from "react";

import { useLocalSearchParams, useRouter } from "expo-router";

import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Alert,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import Screen from "../../components/Screen";
import ObservationForm from "../../components/ObservationForm";

import { COLORS } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";

import { getCelestialObjects } from "../../lib/celestial/objects";
import { createObservation } from "../../lib/observations";
import { uploadObservationImages } from "../../lib/observationImages";

export default function NewObservationPage() {
  const router = useRouter();

  const { object } = useLocalSearchParams();
  const { user, loading: authLoading } = useAuth();

  const [objects, setObjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;

    let active = true;

    async function loadObjects() {
      setLoading(true);
      setError(false);

      try {
        const data = await getCelestialObjects();

        if (active) {
          setObjects(data);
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

    loadObjects();

    return () => {
      active = false;
    };
  }, [userId, retryCount]);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/observations");
    }
  }

  async function handleSave(payload, images = []) {
    // 1. 관측 기록 생성
    const record = await createObservation(user.id, payload);

    let imageUploadFailed = false;

    // 2. 관측 사진 업로드
    try {
      await uploadObservationImages({
        userId: user.id,
        observationId: record.id,
        images,
      });
    } catch (error) {
      console.error("관측 사진 업로드 실패:", error.message);

      imageUploadFailed = true;
    }

    // 3. 생성한 관측 기록 상세 페이지 이동
    router.replace({
      pathname: "/observations/[id]",
      params: {
        id: String(record.id),
      },
    });

    if (imageUploadFailed) {
      Alert.alert("사진 업로드 실패", "관측 기록은 저장되었지만 사진을 저장하지 못했습니다.");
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
            <Text style={styles.eyebrow}>NEW OBSERVATION</Text>

            <Text style={styles.title}>오늘의 밤을 기록하세요</Text>

            <Text style={styles.description}>관측한 천체와 그 순간의 기억을 남겨보세요.</Text>
          </View>

          {authLoading ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : !user ? (
            <View style={styles.empty}>
              <Text style={styles.description}>관측 기록을 작성하려면 로그인해주세요.</Text>

              <Pressable onPress={() => router.replace("/observatory")} accessibilityRole="button">
                <Text style={styles.link}>로그인하기</Text>
              </Pressable>
            </View>
          ) : loading ? (
            <ActivityIndicator size="large" color={COLORS.primary} />
          ) : error ? (
            <View style={styles.empty}>
              <Text style={styles.description}>천체 목록을 불러오지 못했습니다.</Text>

              <Pressable onPress={() => setRetryCount(prev => prev + 1)} accessibilityRole="button">
                <Text style={styles.link}>다시 시도하기</Text>
              </Pressable>
            </View>
          ) : (
            <ObservationForm
              key={user.id}
              objects={objects}
              initialObjectId={typeof object === "string" ? object : ""}
              onSubmit={handleSave}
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
