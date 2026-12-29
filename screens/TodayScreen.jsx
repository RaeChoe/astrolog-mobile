import { useEffect, useState } from "react";

import Ionicons from "@expo/vector-icons/Ionicons";

import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { COLORS } from "../constants/theme";

import WeatherCard from "../components/WeatherCard";
import TonightHighlights from "../components/TonightHighlights";
import WeeklyEvents from "../components/WeeklyEvents";

import { getTodaySkyData } from "../lib/astronomy/today";
import { getCurrentLocation } from "../lib/location";

import { useObserverLocation } from "../contexts/LocationContext";

const MOON_PHASE_ICONS = {
  삭: "🌑",
  초승달: "🌒",
  상현달: "🌓",
  "차오르는 달": "🌔",
  보름달: "🌕",
  "기우는 달": "🌖",
  하현달: "🌗",
  그믐달: "🌘",
};

function formatValue(value, unit = "") {
  if (value === null || value === undefined) {
    return "-";
  }

  return `${value}${unit}`;
}

function getWeatherVisual(condition = "") {
  if (condition.includes("눈")) {
    return {
      symbol: "snow-outline",
      color: "#BAE6FD",
    };
  }

  if (condition.includes("비") || condition.includes("소나기")) {
    return {
      symbol: "rainy-outline",
      color: "#60A5FA",
    };
  }

  if (condition === "맑음") {
    return {
      symbol: "sunny-outline",
      color: "#FBBF24",
    };
  }

  if (condition.includes("구름")) {
    return {
      symbol: "partly-sunny-outline",
      color: "#94A3B8",
    };
  }

  return {
    symbol: "cloudy-outline",
    color: "#94A3B8",
  };
}

function createWeatherCards(sky) {
  const weatherVisual = getWeatherVisual(sky?.condition);

  return [
    {
      label: "기온",
      value: formatValue(sky?.temperature, "°C"),
      symbol: "thermometer-outline",
      color: "#FB923C",
    },
    {
      label: "하늘 상태",
      value: sky?.condition ?? "-",
      ...weatherVisual,
    },
    {
      label: "달 위상",
      value: sky?.moonPhase ?? "-",
      icon: MOON_PHASE_ICONS[sky?.moonPhase],
      sub: `조명률 ${formatValue(sky?.moonIllumination, "%")}`,
    },
    {
      label: "일몰",
      value: sky?.sunset ?? "-",
      symbol: "sunny-outline",
      color: "#FB923C",
      sub: "KST",
    },
    {
      label: "월출",
      value: sky?.moonrise ?? "-",
      symbol: "moon-outline",
      color: "#A5B4FC",
      sub: "KST",
    },
    {
      label: "관측 적합도",
      value: sky?.observationCondition?.label ?? "-",
      symbol: "eye-outline",
      color: "#4ADE80",
      score: sky?.observationCondition?.score,
      sub: sky?.observationCondition?.score ? `${sky.observationCondition.score} / 5` : "-",
    },
    {
      label: "습도",
      value: formatValue(sky?.humidity, "%"),
      symbol: "water-outline",
      color: "#60A5FA",
    },
    {
      label: "풍속",
      value: formatValue(sky?.windSpeed, "m/s"),
      symbol: "speedometer-outline",
      color: "#94A3B8",
    },
    {
      label: "강수확률",
      value: sky?.source === "live" ? formatValue(sky.precipitationProbability, "%") : "-",
      symbol: "umbrella-outline",
      color: "#60A5FA",
    },
    {
      label: "추천 관측 시간",
      value: sky?.recommendation?.available
        ? sky.recommendation.start
        : sky?.source === "live"
          ? "추천 없음"
          : "-",
      sub: sky?.recommendation?.available ? `~ ${sky.recommendation.end}` : "기상 조건 기준",
      symbol: "time-outline",
      color: COLORS.primary,
    },
  ];
}

export default function TodayScreen() {
  const [sky, setSky] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [showMore, setShowMore] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const { location, setLocation } = useObserverLocation();

  const [locationLoading, setLocationLoading] = useState(false);

  const [locationMessage, setLocationMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    const timeout = setTimeout(() => {
      controller.abort();
    }, 15000);

    async function loadSky() {
      setLoading(true);
      setError("");

      try {
        const data = await getTodaySkyData({
          signal: controller.signal,
          location,
        });

        if (active) {
          setSky(data);
        }
      } catch (err) {
        if (active) {
          setSky(null);

          setError(
            err.name === "AbortError"
              ? "응답 시간이 초과되었습니다. 다시 시도해주세요."
              : "관측 환경 정보를 불러오지 못했습니다.",
          );
        }
      } finally {
        clearTimeout(timeout);

        if (active) {
          setLoading(false);
        }
      }
    }

    loadSky();

    return () => {
      active = false;

      clearTimeout(timeout);

      controller.abort();
    };
  }, [refreshKey, location]);

  function handleRefresh() {
    setLoading(true);
    setRefreshKey(prev => prev + 1);
  }

  async function handleUseCurrentLocation() {
    if (locationLoading) {
      return;
    }

    setLocationLoading(true);
    setLocationMessage("");

    try {
      const currentLocation = await getCurrentLocation();

      setSky(null);
      setError("");
      setLoading(true);
      setLocation(currentLocation);
    } catch (err) {
      setLocationMessage(err.message || "현재 위치를 확인하지 못했습니다.");
    } finally {
      setLocationLoading(false);
    }
  }

  function handleUseDefaultLocation() {
    setLocationMessage("");
    setSky(null);
    setError("");
    setLoading(true);
    setLocation(null);
  }

  const weatherData = createWeatherCards(sky);

  const visibleData = showMore ? weatherData : weatherData.slice(0, 4);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={handleRefresh}
          colors={[COLORS.primary]}
          tintColor={COLORS.primary}
          progressBackgroundColor={COLORS.surface}
        />
      }
    >
      {/* HEADER */}

      <View style={styles.header}>
        <Text style={styles.brand}>✦ AstroLog</Text>

        <Text style={styles.title}>오늘 밤,{"\n"}무엇을 볼까요?</Text>

        <View style={styles.locationRow}>
          <Ionicons
            name="location-outline"
            size={15}
            color={location ? COLORS.primary : COLORS.textMuted}
          />

          <Text style={styles.locationText}>
            {location ? `${location.label || "현재 위치"} 기준` : "서울 기준"}
          </Text>

          {sky?.date && <Text style={styles.date}>· {sky.date}</Text>}
        </View>

        <View style={styles.locationActions}>
          <Pressable
            onPress={handleUseCurrentLocation}
            disabled={locationLoading}
            accessibilityRole="button"
            style={styles.locationButton}
          >
            <Ionicons name="locate-outline" size={15} color={COLORS.primary} />

            <Text style={styles.locationButtonText}>
              {locationLoading ? "위치 확인 중..." : location ? "위치 갱신" : "현재 위치 사용"}
            </Text>
          </Pressable>

          {location && (
            <Pressable
              onPress={handleUseDefaultLocation}
              disabled={locationLoading}
              accessibilityRole="button"
              style={styles.locationButton}
            >
              <Text style={styles.defaultLocationText}>서울 기준으로 변경</Text>
            </Pressable>
          )}
        </View>

        {locationMessage ? <Text style={styles.locationMessage}>{locationMessage}</Text> : null}
      </View>

      {/* OBSERVATION ENVIRONMENT */}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>오늘의 관측 환경</Text>

        <Pressable
          onPress={handleRefresh}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="관측 환경 새로고침"
          style={styles.refreshButton}
        >
          <Ionicons
            name="refresh-outline"
            size={20}
            color={loading ? COLORS.textInactive : COLORS.textMuted}
          />
        </Pressable>
      </View>

      {loading && !sky && <Text style={styles.notice}>관측 환경을 불러오는 중...</Text>}

      {sky?.source === "fallback" && (
        <Text style={styles.notice}>기상 정보를 불러오지 못했습니다. 천문 정보만 표시합니다.</Text>
      )}

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.notice}>{error}</Text>

          <Pressable onPress={handleRefresh} accessibilityRole="button" style={styles.retryButton}>
            <Text style={styles.retryText}>다시 시도</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.cardGrid}>
            {visibleData.map(item => (
              <WeatherCard key={item.label} {...item} />
            ))}
          </View>

          <Pressable
            onPress={() => setShowMore(prev => !prev)}
            accessibilityRole="button"
            accessibilityState={{
              expanded: showMore,
            }}
            style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
          >
            <Text style={styles.moreText}>{showMore ? "접기" : "관측 환경 더 보기"}</Text>

            <Ionicons
              name={showMore ? "chevron-up" : "chevron-down"}
              size={16}
              color={COLORS.textMuted}
            />
          </Pressable>
        </>
      )}

      <Text style={styles.source}>기상 정보: 기상청 · 천문 계산: SunCalc</Text>

      {sky && <TonightHighlights sky={sky} />}

      {sky && <WeeklyEvents sky={sky} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 24,
  },
  brand: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 16,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 40,
    color: COLORS.text,
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  locationText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  date: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
  },
  refreshButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  moreButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 12,
  },
  moreText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  pressed: {
    opacity: 0.6,
  },
  notice: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 12,
  },
  errorBox: {
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
  },
  retryButton: {
    alignSelf: "flex-start",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  retryText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  source: {
    marginTop: 12,
    fontSize: 11,
    color: COLORS.textInactive,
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
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  locationButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.primary,
  },
  defaultLocationText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  locationMessage: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
    marginTop: 8,
  },
});
