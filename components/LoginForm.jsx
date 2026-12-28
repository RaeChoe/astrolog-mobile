import { useState } from "react";

import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Image,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { COLORS } from "../constants/theme";
import { supabase } from "../lib/supabase/client";
import { signInWithGoogle } from "../lib/supabase/auth";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // 이메일 로그인
  async function handleLogin() {
    if (loading) return;

    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    setLoading("email");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }

      setPassword("");
    } catch {
      setErrorMessage("로그인에 실패했습니다. 계정 정보와 네트워크 상태를 확인해주세요.");
    } finally {
      setLoading(null);
    }
  }

  // Google 로그인
  async function handleGoogleLogin() {
    if (loading) return;

    setErrorMessage("");
    setLoading("google");

    try {
      await signInWithGoogle();
    } catch (error) {
      setErrorMessage(error.message || "Google 로그인 중 문제가 발생했습니다.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <View style={styles.form}>
      <Text style={styles.label}>이메일</Text>

      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="이메일을 입력하세요"
        placeholderTextColor={COLORS.textInactive}
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!loading}
        accessibilityLabel="이메일"
      />

      <Text style={styles.label}>비밀번호</Text>

      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="비밀번호를 입력하세요"
        placeholderTextColor={COLORS.textInactive}
        secureTextEntry
        autoComplete="current-password"
        autoCapitalize="none"
        editable={!loading}
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        accessibilityLabel="비밀번호"
      />

      {errorMessage ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
      ) : null}

      {/* 이메일 로그인 */}
      <Pressable
        onPress={handleLogin}
        disabled={Boolean(loading)}
        accessibilityRole="button"
        accessibilityState={{ disabled: Boolean(loading) }}
        style={({ pressed }) => [styles.button, (pressed || loading) && styles.buttonPressed]}
      >
        {loading === "email" ? (
          <ActivityIndicator color={COLORS.background} />
        ) : (
          <Text style={styles.buttonText}>로그인</Text>
        )}
      </Pressable>

      {Platform.OS !== "web" && (
        <>
          {/* 구분선 */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>또는</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google 로그인 */}
          <Pressable
            onPress={handleGoogleLogin}
            disabled={Boolean(loading)}
            accessibilityRole="button"
            accessibilityState={{ disabled: Boolean(loading) }}
            style={({ pressed }) => [
              styles.googleButton,
              (pressed || loading) && styles.buttonPressed,
            ]}
          >
            {loading === "google" ? (
              <ActivityIndicator color={COLORS.text} />
            ) : (
              <>
                <Image
                  source={require("../assets/google-logo.png")}
                  style={styles.googleLogo}
                  resizeMode="contain"
                />

                <Text style={styles.googleButtonText}>Google로 계속하기</Text>
              </>
            )}
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 8,
    marginTop: 16,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  input: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10,
    color: COLORS.text,
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 46,
    marginBottom: 4,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    minHeight: 46,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: "bold",
  },
  error: {
    color: "#F87171",
    fontSize: 13,
    lineHeight: 20,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 6,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  googleButton: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10,
    minHeight: 46,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  googleButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "500",
  },
  googleLogo: {
    width: 20,
    height: 20,
  },
});
