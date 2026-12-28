import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { COLORS } from "../constants/theme";
import { getProfile, getProfileAvatarUrl } from "../lib/profiles";

export default function ProfileSummary({ user }) {
  const [profile, setProfile] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadProfile() {
        setLoading(true);
        setError(false);

        try {
          const data = await getProfile(user.id);

          if (!active) return;

          setProfile(data);

          if (!data) {
            setError(true);
            setAvatarUrl(null);
            return;
          }

          try {
            const url = await getProfileAvatarUrl(data.avatar_url);

            if (active) {
              setAvatarUrl(url);
            }
          } catch {
            if (active) {
              setAvatarUrl(null);
            }
          }
        } catch {
          if (active) {
            setError(true);
            setProfile(null);
            setAvatarUrl(null);
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadProfile();

      return () => {
        active = false;
      };
    }, [user.id]),
  );

  const nickname =
    profile?.nickname || user.user_metadata?.nickname || user.email?.split("@")[0] || "Stargazer";

  const joinedDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
      })
    : null;

  if (loading) {
    return <ActivityIndicator size="large" color={COLORS.primary} />;
  }

  return (
    <View style={styles.container}>
      {avatarUrl ? (
        <Image
          source={{ uri: avatarUrl }}
          style={styles.avatar}
          resizeMode="cover"
          onError={() => setAvatarUrl(null)}
          accessibilityLabel="프로필 이미지"
        />
      ) : (
        <View style={styles.avatarFallback}>
          <Ionicons name="person-outline" size={44} color={COLORS.primary} />
        </View>
      )}

      <Text style={styles.nickname}>{nickname}</Text>

      <Text style={styles.email}>{user.email}</Text>

      {joinedDate && <Text style={styles.joined}>Joined {joinedDate}</Text>}

      {error && (
        <Text style={styles.warning}>프로필 정보를 불러오지 못해 기본 정보로 표시합니다.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 16,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  nickname: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 8,
  },
  email: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  joined: {
    color: COLORS.textInactive,
    fontSize: 12,
  },
  warning: {
    color: "#FBBF24",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
});
