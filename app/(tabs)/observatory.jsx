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

import { COLORS } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase/client";

export default function ObservatoryPage() {
  const { user, loading } = useAuth();

  const [signingOut, setSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogout() {
    if (signingOut) return;

    setSigningOut(true);
    setErrorMessage("");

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
            <Ionicons name="person-circle-outline" size={64} color={COLORS.primary} />

            <Text style={styles.title}>My Observatory</Text>

            <Text style={styles.description}>
              {user ? "나만의 관측 활동을 확인하세요." : "로그인하고 나만의 밤하늘을 기록하세요."}
            </Text>
          </View>

          {/* 로그인 상태에 따른 화면 분기 */}
          {loading ? (
            <ActivityIndicator color={COLORS.primary} size="large" />
          ) : user ? (
            <View style={styles.accountSection}>
              <View style={styles.accountCard}>
                <View style={styles.statusRow}>
                  <Ionicons name="checkmark-circle" size={18} color="#34D399" />

                  <Text style={styles.statusText}>로그인 완료</Text>
                </View>

                <Text style={styles.label}>이메일</Text>

                <Text style={styles.email}>{user.email}</Text>
              </View>

              {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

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
          ) : (
            <LoginForm />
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
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
  },
  header: {
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.text,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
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
  label: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  email: {
    color: COLORS.text,
    fontSize: 16,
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
});
