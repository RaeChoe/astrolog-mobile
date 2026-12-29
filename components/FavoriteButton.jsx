import { useCallback, useRef, useState } from "react";

import { useFocusEffect, useRouter } from "expo-router";

import { ActivityIndicator, Alert, Pressable, StyleSheet, Text } from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { COLORS } from "../constants/theme";
import { useAuth } from "../contexts/AuthContext";

import { getFavoriteStatus, addFavorite, removeFavorite } from "../lib/celestial/favorites";

export default function FavoriteButton({ objectId }) {
  const { user, loading } = useAuth();

  return (
    <FavoriteToggle
      key={`${user?.id ?? "guest"}:${objectId}`}
      userId={user?.id}
      objectId={objectId}
      authLoading={loading}
    />
  );
}

function FavoriteToggle({ userId, objectId, authLoading }) {
  const router = useRouter();

  const [favorite, setFavorite] = useState(false);
  const [loading, setLoading] = useState(Boolean(userId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const savingRef = useRef(false);

  // 천체 즐겨찾기 상태 조회
  useFocusEffect(
    useCallback(() => {
      if (!userId) return;

      let active = true;

      async function loadFavorite() {
        setLoading(true);
        setError(false);

        try {
          const result = await getFavoriteStatus(userId, objectId);

          if (active) setFavorite(result);
        } catch (error) {
          console.error(error.message);

          if (active) setError(true);
        } finally {
          if (active) setLoading(false);
        }
      }

      loadFavorite();

      return () => {
        active = false;
      };
    }, [userId, objectId, retryCount]),
  );

  async function handleFavorite() {
    if (authLoading || loading || savingRef.current) {
      return;
    }

    if (!userId) {
      router.navigate("/observatory");
      return;
    }

    if (error) {
      setRetryCount(prev => prev + 1);
      return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
      if (favorite) {
        await removeFavorite(userId, objectId);
      } else {
        await addFavorite(userId, objectId);
      }

      setFavorite(prev => !prev);
    } catch (error) {
      console.error("관심 천체 오류:", error.message);

      Alert.alert("관심 천체", "관심 천체를 변경하지 못했습니다. 다시 시도해주세요.");

      // DB의 현재 상태 재확인
      setRetryCount(prev => prev + 1);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const busy = loading || saving || authLoading;

  return (
    <Pressable
      onPress={handleFavorite}
      disabled={busy}
      accessibilityRole="togglebutton"
      accessibilityLabel={
        error ? "관심 천체 상태 다시 확인" : favorite ? "관심 천체에서 제거" : "관심 천체에 추가"
      }
      accessibilityState={{
        checked: favorite,
        disabled: busy,
      }}
      style={({ pressed }) => [
        styles.button,
        favorite && styles.activeButton,
        (pressed || busy) && styles.pressed,
      ]}
    >
      {busy ? (
        <ActivityIndicator size="small" color={COLORS.primary} />
      ) : (
        <Ionicons name={favorite ? "star" : "star-outline"} size={18} color={COLORS.primary} />
      )}

      <Text style={styles.buttonText}>
        {error ? "다시 시도" : favorite ? "관심 천체" : "관심 천체 추가"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  activeButton: {
    borderColor: COLORS.primary,
    backgroundColor: "rgba(129, 140, 248, 0.1)",
  },
  buttonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.6,
  },
});
