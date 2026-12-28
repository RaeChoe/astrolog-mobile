import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Pressable, StyleSheet, Text, View } from "react-native";

import WeatherCard from "./components/WeatherCard";

const weatherData = [
  { id: 1, label: "기온", value: "5°C" },
  { id: 2, label: "습도", value: "42%" },
  { id: 3, label: "구름량", value: "10%" },
  { id: 4, label: "일몰", value: "17:24" },
  { id: 5, label: "달 위상", value: "초승달" },
];

export default function App() {
  const [showMore, setShowMore] = useState(false);

  const visibleData = showMore ? weatherData : weatherData.slice(0, 4);

  return (
    <View style={styles.container}>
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

      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080B16",
    paddingHorizontal: 20,
    paddingTop: 64,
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
