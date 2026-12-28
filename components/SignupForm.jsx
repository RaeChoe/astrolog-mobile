import { useState } from "react";

import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { COLORS } from "../constants/theme";
import { supabase } from "../lib/supabase/client";

export default function SignupForm({ onComplete, onCancel }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [nickname, setNickname] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSignup() {
    if (loading) return;

    setErrorMessage("");

    // 필수 입력값 확인
    if (!email.trim() || !password || !passwordConfirm || !nickname.trim()) {
      setErrorMessage("모든 항목을 입력해주세요.");
      return;
    }

    // 이메일 형식 확인
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("이메일 형식을 확인해주세요.");
      return;
    }

    // 비밀번호 길이 확인
    if (password.length < 8) {
      setErrorMessage("비밀번호는 8자 이상 입력해주세요.");
      return;
    }

    // 비밀번호 일치 확인
    if (password !== passwordConfirm) {
      setErrorMessage("비밀번호가 일치하지 않습니다.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            nickname: nickname.trim(),
          },
        },
      });

      if (error) {
        throw error;
      }

      onComplete(Boolean(data.session));
    } catch {
      setErrorMessage("회원가입에 실패했습니다. 입력 정보와 네트워크 상태를 확인해주세요.");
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
        placeholder="8자 이상 입력해주세요"
        placeholderTextColor={COLORS.textInactive}
        secureTextEntry
        autoComplete="new-password"
        autoCapitalize="none"
        editable={!loading}
        accessibilityLabel="비밀번호"
      />

      <Text style={styles.label}>비밀번호 확인</Text>

      <TextInput
        style={styles.input}
        value={passwordConfirm}
        onChangeText={setPasswordConfirm}
        placeholder="비밀번호를 다시 입력하세요"
        placeholderTextColor={COLORS.textInactive}
        secureTextEntry
        autoComplete="new-password"
        autoCapitalize="none"
        editable={!loading}
        accessibilityLabel="비밀번호 확인"
      />

      <Text style={styles.label}>닉네임</Text>

      <TextInput
        style={styles.input}
        value={nickname}
        onChangeText={setNickname}
        placeholder="사용할 닉네임을 입력하세요"
        placeholderTextColor={COLORS.textInactive}
        maxLength={30}
        editable={!loading}
        accessibilityLabel="닉네임"
        returnKeyType="done"
        onSubmitEditing={handleSignup}
      />

      {errorMessage ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
      ) : null}

      <Pressable
        onPress={handleSignup}
        disabled={loading}
        accessibilityRole="button"
        style={({ pressed }) => [styles.button, (pressed || loading) && styles.pressed]}
      >
        {loading ? (
          <ActivityIndicator color={COLORS.background} />
        ) : (
          <Text style={styles.buttonText}>회원가입</Text>
        )}
      </Pressable>

      <View style={styles.switchRow}>
        <Text style={styles.switchText}>이미 계정이 있나요?</Text>

        <Pressable
          onPress={onCancel}
          disabled={loading}
          accessibilityRole="button"
          style={styles.switchButton}
        >
          <Text style={styles.link}>로그인</Text>
        </Pressable>
      </View>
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
    minHeight: 52,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  buttonText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: "bold",
  },
  pressed: {
    opacity: 0.7,
  },
  error: {
    color: "#F87171",
    fontSize: 13,
    lineHeight: 20,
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
