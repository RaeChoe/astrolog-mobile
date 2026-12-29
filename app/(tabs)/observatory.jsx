import { useState } from "react";

import {
  ActivityIndicator,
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
import LoginForm from "../../components/LoginForm";
import SignupForm from "../../components/SignupForm";
import ProfileSummary from "../../components/ProfileSummary";
import FavoriteList from "../../components/FavoriteList";
import ObservatoryOverview from "../../components/ObservatoryOverview";

import { COLORS } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase/client";

export default function ObservatoryPage() {
  const { user, loading } = useAuth();

  const [authMode, setAuthMode] = useState("login");
  const [successMessage, setSuccessMessage] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function handleSignupComplete(hasSession) {
    setAuthMode("login");

    if (!hasSession) {
      setSuccessMessage(
        "가입 요청을 완료했습니다. 인증 메일이 도착했다면 이메일 인증 후 로그인해주세요.",
      );
    } else {
      setSuccessMessage("");
    }
  }

  function handleSignupStart() {
    setSuccessMessage("");
    setAuthMode("signup");
  }

  async function handleLogout() {
    if (signingOut) return;

    setSigningOut(true);
    setErrorMessage("");

    // 다시 로그인 화면을 표시하도록 초기화
    setAuthMode("login");
    setSuccessMessage("");

    try {
      const { error } = await supabase.auth.signOut({
        scope: "local",
      });

      if (error) {
        throw error;
      }
    } catch {
      setErrorMessage("로그아웃 처리 중 문제가 발생했습니다.");
    } finally {
      setSigningOut(false);
    }
  }

  const isSignup = !user && authMode === "signup";

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 화면 제목 */}
          <View style={styles.header}>
            <Ionicons
              name={isSignup ? "person-add-outline" : "person-circle-outline"}
              size={44}
              color={COLORS.primary}
            />

            <Text style={styles.title}>{isSignup ? "Create Account" : "My Observatory"}</Text>

            <Text style={styles.description}>
              {user
                ? "나만의 관측 활동을 확인하세요."
                : isSignup
                  ? "나만의 관측 기록을 시작하세요."
                  : "로그인하고 나만의 밤하늘을 기록하세요."}
            </Text>
          </View>

          {loading ? (
            <ActivityIndicator color={COLORS.primary} size="large" />
          ) : user ? (
            <View style={styles.accountSection}>
              {/* 프로필 카드 */}
              <View style={styles.accountCard}>
                <View style={styles.statusRow}>
                  <Ionicons name="checkmark-circle" size={18} color="#34D399" />

                  <Text style={styles.statusText}>로그인 완료</Text>
                </View>

                <ProfileSummary key={user.id} user={user} />
              </View>

              {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

              {/* 관측 통계 및 최근 기록 */}
              <ObservatoryOverview key={`overview-${user.id}`} userId={user.id} />

              {/* 관심 천체 목록 */}
              <FavoriteList key={`favorites-${user.id}`} userId={user.id} />

              {/* 로그아웃 버튼 */}
              <Pressable
                onPress={handleLogout}
                disabled={signingOut}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.logoutButton,
                  (pressed || signingOut) && styles.pressed,
                ]}
              >
                <Ionicons name="log-out-outline" size={20} color={COLORS.text} />

                <Text style={styles.logoutText}>{signingOut ? "로그아웃 중..." : "로그아웃"}</Text>
              </Pressable>
            </View>
          ) : isSignup ? (
            <SignupForm onComplete={handleSignupComplete} onCancel={() => setAuthMode("login")} />
          ) : (
            <>
              {successMessage ? (
                <Text style={styles.success} accessibilityLiveRegion="polite">
                  {successMessage}
                </Text>
              ) : null}

              <LoginForm />

              <View style={styles.switchRow}>
                <Text style={styles.switchText}>아직 계정이 없나요?</Text>

                <Pressable
                  onPress={handleSignupStart}
                  accessibilityRole="button"
                  style={styles.switchButton}
                >
                  <Text style={styles.link}>회원가입</Text>
                </Pressable>
              </View>
            </>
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
    paddingTop: 20,
    paddingBottom: 24,
  },
  header: {
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.text,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textMuted,
    textAlign: "center",
  },
  accountSection: {
    marginTop: 28,
    gap: 16,
  },
  accountCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusText: {
    color: "#34D399",
    fontSize: 13,
    fontWeight: "500",
  },
  logoutButton: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  logoutText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "500",
  },
  pressed: {
    opacity: 0.7,
  },
  error: {
    color: "#F87171",
    fontSize: 13,
  },
  success: {
    color: "#34D399",
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 16,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  switchText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  switchButton: {
    paddingHorizontal: 4,
    minHeight: 44,
    justifyContent: "center",
  },
  link: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "bold",
  },
});
