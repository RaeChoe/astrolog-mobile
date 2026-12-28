import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import WeatherCard from "../components/WeatherCard";

const weatherData = [
  { id: 1, label: "기온", value: "5°C" },
  { id: 2, label: "습도", value: "42%" },
  { id: 3, label: "구름량", value: "10%" },
  { id: 4, label: "일몰", value: "17:24" },
  { id: 5, label: "달 위상", value: "초승달" },
  { id: 6, label: "월출", value: "10:30" },
  { id: 7, label: "관측 적합도", value: "4/5" },
  { id: 8, label: "풍속", value: "2m/s" },
  { id: 9, label: "달 조명률", value: "25%" },
  { id: 10, label: "강수확률", value: "0%" },
  { id: 11, label: "추천 시작", value: "21:00" },
  { id: 12, label: "추천 종료", value: "23:30" },
];

export default function TodayScreen() {
  const [showMore, setShowMore] = useState(false);

  const visibleData = showMore ? weatherData : weatherData.slice(0, 4);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>✦ AstroLog</Text>
            <Text style={styles.description}>오늘의 밤하늘을 기록하다</Text>
          </View>

          <Text style={styles.sectionTitle}>오늘의 관측 환경</Text>

          <View style={styles.cardGrid}>
            {visibleData.map(item => (
              <WeatherCard key={item.id} label={item.label} value={item.value} />
            ))}
          </View>

          <Pressable
            onPress={() => setShowMore(prev => !prev)}
            accessibilityRole="button"
            accessibilityState={{ expanded: showMore }}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          >
            <Text style={styles.buttonText}>{showMore ? "접기 ↑" : "더 보기 ↓"}</Text>
          </Pressable>
        </ScrollView>

        <StatusBar style="light" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080B16",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 24,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  description: {
    marginTop: 8,
    fontSize: 14,
    color: "#94A3B8",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 16,
  },
  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  button: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginTop: 16,
  },
  buttonPressed: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#E2E8F0",
    fontSize: 14,
    fontWeight: "bold",
  },
});
