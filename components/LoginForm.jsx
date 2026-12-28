import { useState } from "react";

import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { COLORS } from "../constants/theme";
import { supabase } from "../lib/supabase/client";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogin() {
    if (loading) return;

    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    setLoading(true);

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
      setLoading(false);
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

      <Pressable
        onPress={handleLogin}
        disabled={loading}
        accessibilityRole="button"
        accessibilityState={{ disabled: loading }}
        style={({ pressed }) => [styles.button, (pressed || loading) && styles.buttonPressed]}
      >
        {loading ? (
          <ActivityIndicator color={COLORS.background} />
        ) : (
          <Text style={styles.buttonText}>로그인</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 12,
    marginTop: 28,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  input: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    color: COLORS.text,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 8,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    minHeight: 52,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: "bold",
  },
  error: {
    color: "#F87171",
    fontSize: 13,
    lineHeight: 20,
  },
});
