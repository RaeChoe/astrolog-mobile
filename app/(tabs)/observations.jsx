import { useCallback, useState } from "react";

import { useFocusEffect, useRouter } from "expo-router";

import { ActivityIndicator, Pressable, SectionList, StyleSheet, Text, View } from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import Screen from "../../components/Screen";
import ObservationCard from "../../components/ObservationCard";

import { COLORS } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";

import { getObservations, groupObservationsByMonth } from "../../lib/observations";

export default function ObservationsPage() {
  const router = useRouter();

  const { user, loading } = useAuth();

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>OBSERVATIONS</Text>

        <Text style={styles.title}>관측 기록</Text>

        <Text style={styles.description}>밤하늘에서 만난 순간들을 다시 돌아보세요.</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : !user ? (
        <View style={styles.empty}>
          <Ionicons name="lock-closed-outline" size={40} color={COLORS.primary} />

          <Text style={styles.emptyTitle}>로그인이 필요합니다</Text>

          <Text style={styles.emptyText}>로그인하고 나만의 밤하늘을 기록하세요.</Text>

          <Pressable
            onPress={() => router.navigate("/observatory")}
            style={styles.button}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>로그인하기</Text>
          </Pressable>
        </View>
      ) : (
        <ObservationList key={user.id} userId={user.id} />
      )}
    </Screen>
  );
}

function ObservationList({ userId }) {
  const [observations, setObservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadObservations() {
        setLoading(true);
        setError(false);

        try {
          const data = await getObservations(userId);

          if (active) {
            setObservations(data);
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

      loadObservations();

      return () => {
        active = false;
      };
    }, [userId, retryCount]),
  );

  const sections = groupObservationsByMonth(observations);

  if (loading) {
    return <ActivityIndicator size="large" color={COLORS.primary} />;
  }

  if (error) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>관측 기록을 불러오지 못했습니다.</Text>

        <Pressable
          onPress={() => setRetryCount(prev => prev + 1)}
          style={styles.button}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>다시 시도하기</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SectionList
      sections={sections}
      keyExtractor={item => String(item.id)}
      renderItem={({ item }) => <ObservationCard observation={item} />}
      renderSectionHeader={({ section }) => <Text style={styles.monthTitle}>{section.title}</Text>}
      ListHeaderComponent={
        <Text style={styles.resultCount}>{observations.length}개의 관측 기록</Text>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Ionicons name="book-outline" size={44} color={COLORS.primary} />

          <Text style={styles.emptyTitle}>관측 기록이 없습니다</Text>

          <Text style={styles.emptyText}>아직 남겨진 관측 기록이 없습니다.</Text>
        </View>
      }
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      stickySectionHeadersEnabled={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
    />
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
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
    fontSize: 28,
    fontWeight: "bold",
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  resultCount: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginBottom: 8,
  },
  monthTitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: "bold",
    letterSpacing: 1,
    marginTop: 16,
    marginBottom: 12,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 48,
    gap: 12,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  buttonText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: "bold",
  },
});
