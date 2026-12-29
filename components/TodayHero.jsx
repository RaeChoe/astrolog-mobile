import { useRouter } from "expo-router";

import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";

import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "../constants/theme";

export default function TodayHero({
  sky,
  location,
  locationLoading,
  locationMessage,
  onUseCurrentLocation,
  onUseDefaultLocation,
}) {
  const router = useRouter();

  return (
    <View style={styles.hero}>
      {/* BACKGROUND */}

      <Image
        source={require("../assets/images/today-hero.png")}
        style={styles.background}
        resizeMode="cover"
      />

      <LinearGradient
        colors={["rgba(8, 11, 22, 0.25)", "rgba(8, 11, 22, 0.65)", COLORS.background]}
        locations={[0, 0.55, 1]}
        style={styles.gradient}
        pointerEvents="none"
      />

      {/* HERO CONTENT */}

      <View style={styles.content}>
        <View style={styles.brandRow}>
          <Ionicons name="sparkles" size={17} color="#A5B4FC" />

          <Text style={styles.brand}>AstroLog</Text>
        </View>

        <Text style={styles.title}>오늘 밤,{"\n"}무엇을 볼까요?</Text>

        {/* LOCATION */}

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={15} color="#A5B4FC" />

          <Text style={styles.locationText}>
            {location ? `${location.label || "현재 위치"} 기준` : "서울 기준"}
          </Text>

          {sky?.date && <Text style={styles.locationText}>· {sky.date}</Text>}
        </View>

        <View style={styles.locationActions}>
          <Pressable
            onPress={onUseCurrentLocation}
            disabled={locationLoading}
            accessibilityRole="button"
            style={styles.locationButton}
          >
            <Ionicons name="locate-outline" size={15} color="#A5B4FC" />

            <Text style={styles.locationButtonText}>
              {locationLoading ? "위치 확인 중..." : location ? "위치 갱신" : "현재 위치 사용"}
            </Text>
          </Pressable>

          {location && (
            <Pressable
              onPress={onUseDefaultLocation}
              disabled={locationLoading}
              accessibilityRole="button"
              style={styles.locationButton}
            >
              <Text style={styles.defaultLocationText}>서울 기준으로 변경</Text>
            </Pressable>
          )}
        </View>

        {locationMessage ? <Text style={styles.locationMessage}>{locationMessage}</Text> : null}

        {/* CTA */}

        <View style={styles.actionRow}>
          <Pressable
            onPress={() => router.navigate("/explore")}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionButton,
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="telescope-outline" size={18} color={COLORS.background} />

            <Text style={styles.primaryButtonText}>천체 탐색</Text>
          </Pressable>

          <Pressable
            onPress={() => router.navigate("/observations")}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionButton,
              styles.secondaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="book-outline" size={18} color={COLORS.text} />

            <Text style={styles.secondaryButtonText}>관측 기록</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    position: "relative",
    marginHorizontal: -20,
    marginBottom: 14,
    backgroundColor: COLORS.background,
    overflow: "hidden",
  },
  background: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 22,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  brand: {
    fontSize: 17,
    fontWeight: "700",
    color: "#A5B4FC",
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 39,
    color: COLORS.text,
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 5,
  },
  locationText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  locationActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  locationButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 40,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: "rgba(17, 24, 39, 0.8)",
    borderColor: "rgba(148, 163, 184, 0.25)",
    borderWidth: 1,
    borderRadius: 8,
  },
  locationButtonText: {
    color: "#A5B4FC",
    fontSize: 12,
    fontWeight: "600",
  },
  defaultLocationText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  locationMessage: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 18,
  },
  actionButton: {
    flex: 1,
    minWidth: 125,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 44,
    borderRadius: 10,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  secondaryButton: {
    backgroundColor: "rgba(17, 24, 39, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.4)",
  },
  primaryButtonText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: "700",
  },
  secondaryButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
});
