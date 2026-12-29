import { useCallback, useRef, useState } from "react";

import { useFocusEffect } from "expo-router";

import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";

import { COLORS } from "../constants/theme";

import { getProfile, getProfileAvatarUrl, updateProfile, validateAvatar } from "../lib/profiles";

export default function ProfileSummary({ user }) {
  const [profile, setProfile] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [editing, setEditing] = useState(false);
  const [nickname, setNickname] = useState("");
  const [avatarAsset, setAvatarAsset] = useState(null);

  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const busyRef = useRef(false);

  // 프로필 데이터 조회
  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadProfile() {
        setLoading(true);
        setLoadError(false);

        try {
          const data = await getProfile(user.id);

          if (!active) return;

          setProfile(data);

          if (!data) {
            setLoadError(true);
            setAvatarUrl(null);
            return;
          }

          try {
            const url = await getProfileAvatarUrl(data.avatar_url);

            if (active) setAvatarUrl(url);
          } catch {
            if (active) setAvatarUrl(null);
          }
        } catch {
          if (active) {
            setLoadError(true);
            setProfile(null);
            setAvatarUrl(null);
          }
        } finally {
          if (active) setLoading(false);
        }
      }

      loadProfile();

      return () => {
        active = false;
      };
    }, [user.id, retryCount]),
  );

  const displayName =
    profile?.nickname || user.user_metadata?.nickname || user.email?.split("@")[0] || "Stargazer";

  const joinedDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
      })
    : null;

  const previewUrl = avatarAsset?.uri || avatarUrl;

  const busy = saving || picking;

  // 수정 모드 시작
  function handleEdit() {
    setNickname(displayName);
    setAvatarAsset(null);
    setEditing(true);
    setErrorMessage("");
    setSuccessMessage("");
  }

  // 수정 취소
  function handleCancel() {
    if (busyRef.current) return;

    setEditing(false);
    setAvatarAsset(null);
    setNickname(displayName);
    setErrorMessage("");
  }

  // 프로필 이미지 선택
  async function handlePickAvatar() {
    if (!editing || busyRef.current) return;

    busyRef.current = true;
    setPicking(true);
    setErrorMessage("");

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        allowsMultipleSelection: false,
        aspect: [1, 1],
        quality: 1,
      });

      if (result.canceled) return;

      const asset = result.assets[0];

      validateAvatar(asset);

      setAvatarAsset(asset);
    } catch (error) {
      console.error("프로필 사진 오류:", error.message);

      setErrorMessage(error.message || "사진을 선택하지 못했습니다.");
    } finally {
      busyRef.current = false;
      setPicking(false);
    }
  }

  // 프로필 저장
  async function handleSave() {
    if (busyRef.current || !profile) return;

    setErrorMessage("");
    setSuccessMessage("");

    const trimmedNickname = nickname.trim();

    if (!trimmedNickname || trimmedNickname.length > 20) {
      setErrorMessage("닉네임은 1~20자로 입력해주세요.");
      return;
    }

    busyRef.current = true;
    setSaving(true);

    try {
      const updated = await updateProfile({
        userId: user.id,
        nickname: trimmedNickname,
        avatarAsset,
        previousAvatarPath: profile.avatar_url,
      });

      setProfile(updated);

      try {
        const url = await getProfileAvatarUrl(updated.avatar_url);

        setAvatarUrl(url);
      } catch {
        setAvatarUrl(null);
      }

      setAvatarAsset(null);
      setEditing(false);

      setSuccessMessage("프로필이 수정되었습니다.");
    } catch (error) {
      console.error("프로필 수정 오류:", error.message);

      setErrorMessage("프로필을 수정하지 못했습니다. 다시 시도해주세요.");
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  }

  function handlePreviewError() {
    if (avatarAsset) {
      setAvatarAsset(null);

      setErrorMessage("선택한 사진을 미리 볼 수 없습니다.");
    } else {
      setAvatarUrl(null);
    }
  }

  if (loading) {
    return <ActivityIndicator size="large" color={COLORS.primary} />;
  }

  return (
    <View style={styles.container}>
      {/* 프로필 사진 */}
      <Pressable
        onPress={handlePickAvatar}
        disabled={!editing || busy}
        accessibilityRole="button"
        accessibilityLabel="프로필 사진 변경"
        style={styles.avatarWrapper}
      >
        {previewUrl ? (
          <Image
            source={{ uri: previewUrl }}
            style={styles.avatar}
            resizeMode="cover"
            onError={handlePreviewError}
            accessibilityLabel="프로필 이미지"
          />
        ) : (
          <View style={styles.avatarFallback}>
            <Ionicons name="person-outline" size={44} color={COLORS.primary} />
          </View>
        )}

        {editing && (
          <View style={styles.cameraBadge}>
            <Ionicons name="camera-outline" size={17} color={COLORS.background} />
          </View>
        )}
      </Pressable>

      {editing ? (
        <>
          <Text style={styles.hint}>JPG, PNG, WEBP · 최대 3MB</Text>

          {/* 닉네임 입력 */}
          <View style={styles.field}>
            <View style={styles.fieldHeader}>
              <Text style={styles.label}>닉네임</Text>

              <Text style={styles.hint}>{nickname.length} / 20</Text>
            </View>

            <TextInput
              value={nickname}
              onChangeText={setNickname}
              placeholder="닉네임"
              placeholderTextColor={COLORS.textInactive}
              maxLength={20}
              editable={!busy}
              accessibilityLabel="닉네임"
              style={styles.input}
            />
          </View>

          {/* 수정 버튼 */}
          <View style={styles.actionRow}>
            <Pressable
              onPress={handleCancel}
              disabled={busy}
              accessibilityRole="button"
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>취소</Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              disabled={busy || loadError}
              accessibilityRole="button"
              style={styles.saveButton}
            >
              {saving ? (
                <ActivityIndicator color={COLORS.background} />
              ) : (
                <Text style={styles.saveText}>저장</Text>
              )}
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.nickname}>{displayName}</Text>

          <Text style={styles.email}>{user.email}</Text>

          {joinedDate && <Text style={styles.joined}>Joined {joinedDate}</Text>}

          {!loadError && (
            <Pressable
              onPress={handleEdit}
              accessibilityRole="button"
              style={({ pressed }) => [styles.editButton, pressed && { opacity: 0.7 }]}
            >
              <Ionicons name="pencil-outline" size={16} color={COLORS.primary} />

              <Text style={styles.editText}>프로필 수정</Text>
            </Pressable>
          )}
        </>
      )}

      {loadError && (
        <>
          <Text style={styles.warning}>프로필 정보를 불러오지 못했습니다.</Text>

          <Pressable onPress={() => setRetryCount(prev => prev + 1)} accessibilityRole="button">
            <Text style={styles.editText}>다시 시도하기</Text>
          </Pressable>
        </>
      )}

      {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

      {!!successMessage && <Text style={styles.success}>{successMessage}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
  },
  avatarWrapper: {
    position: "relative",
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
  cameraBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  nickname: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 6,
  },
  email: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  joined: {
    color: COLORS.textInactive,
    fontSize: 12,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 14,
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 4,
  },
  editText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
  },

  // 수정 모드
  field: {
    alignSelf: "stretch",
    gap: 8,
    marginTop: 6,
  },
  fieldHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  hint: {
    color: COLORS.textMuted,
    fontSize: 11,
    lineHeight: 17,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    color: COLORS.text,
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  actionRow: {
    flexDirection: "row",
    alignSelf: "stretch",
    gap: 10,
    marginTop: 4,
  },
  cancelButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: COLORS.text,
    fontSize: 14,
  },
  saveButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: "bold",
  },
  warning: {
    color: "#FBBF24",
    fontSize: 12,
    textAlign: "center",
  },
  error: {
    color: "#F87171",
    fontSize: 12,
    textAlign: "center",
  },
  success: {
    color: "#34D399",
    fontSize: 12,
    textAlign: "center",
  },
});
