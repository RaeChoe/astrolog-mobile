import { useCallback, useState } from "react";

import { useFocusEffect } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "../constants/theme";

import WeatherCard from "./WeatherCard";

import { useObserverLocation } from "../contexts/LocationContext";

import { getCurrentObservation } from "../lib/astronomy/observation";

const DIRECTIONS = {
  N: "북쪽",
  NE: "북동쪽",
  E: "동쪽",
  SE: "남동쪽",
  S: "남쪽",
  SW: "남서쪽",
  W: "서쪽",
  NW: "북서쪽",
};

function Compass({ azimuth }) {
  return (
    <View style={styles.compass}>
      <Text style={[styles.point, styles.north]}>N</Text>
      <Text style={[styles.point, styles.east]}>E</Text>
      <Text style={[styles.point, styles.south]}>S</Text>
      <Text style={[styles.point, styles.west]}>W</Text>

      <View
        style={[
          styles.needle,
          {
            transform: [{ rotate: `${azimuth}deg` }],
          },
        ]}
      >
        <Ionicons name="arrow-up" size={38} color={COLORS.primary} />
      </View>
    </View>
  );
}

export default function CurrentObservation({ externalId }) {
  const { location } = useObserverLocation();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!externalId) {
        setLoading(false);
        return;
      }

      const controller = new AbortController();

      let active = true;

      const timeout = setTimeout(() => {
        controller.abort();
      }, 15000);

      async function loadObservation() {
        setLoading(true);
        setError(false);
        setData(null);

        try {
          const result = await getCurrentObservation({
            externalId,
            location,
            signal: controller.signal,
          });

          if (active) {
            setData(result);
          }
        } catch {
          if (active) {
            setError(true);
          }
        } finally {
          clearTimeout(timeout);

          if (active) {
            setLoading(false);
          }
        }
      }

      loadObservation();

      return () => {
        active = false;
        clearTimeout(timeout);
        controller.abort();
      };
    }, [externalId, location, refreshKey]),
  );

  const position = data?.position;

  const calculatedTime = data?.calculatedAt
    ? new Date(data.calculatedAt).toLocaleTimeString("ko-KR", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Seoul",
      })
    : null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>현재 관측 정보</Text>

        <Pressable
          onPress={() => setRefreshKey(prev => prev + 1)}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="관측 정보 새로고침"
          style={styles.refreshButton}
        >
          <Ionicons name="refresh-outline" size={20} color={COLORS.textMuted} />
        </Pressable>
      </View>

      <View style={styles.locationRow}>
        <Ionicons name="location-outline" size={14} color={COLORS.primary} />

        <Text style={styles.locationText}>
          {location?.label || (location ? "현재 위치" : "서울")}
          {" 기준"}
          {calculatedTime ? ` · ${calculatedTime} KST` : ""}
        </Text>
      </View>

      {loading ? (
        <View style={styles.emptyBox}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      ) : error ? (
        <View style={styles.emptyBox}>
          <Text style={styles.notice}>관측 정보를 불러오지 못했습니다. 새로고침해주세요.</Text>
        </View>
      ) : !position ? (
        <View style={styles.emptyBox}>
          <Text style={styles.notice}>현재 위치 계산을 지원하지 않는 천체입니다.</Text>
        </View>
      ) : (
        <>
          <View style={styles.compassCard}>
            <Compass azimuth={position.azimuth} />

            <View style={styles.compassContent}>
              <Text style={styles.notice}>현재 방위</Text>

              <Text style={styles.direction}>{DIRECTIONS[position.direction]}</Text>

              <Text style={styles.azimuth}>
                {position.direction}
                {" · "}
                {position.azimuthLabel}
              </Text>
            </View>
          </View>

          <View style={styles.cardGrid}>
            <WeatherCard
              label="현재 고도"
              value={position.altitudeLabel}
              symbol="trending-up-outline"
              sub={position.altitude > 0 ? "지평선 위" : "지평선 이하"}
            />

            <WeatherCard
              label="관측 조건"
              value={data.condition}
              symbol="eye-outline"
              color={["좋음", "매우 좋음"].includes(data.condition) ? "#4ADE80" : COLORS.primary}
              sub="현재 관측 환경 기준"
            />
          </View>

          <Text style={styles.source}>
            천체의 계산 방위이며 기기 방향을 나타내는 나침반은 아닙니다.
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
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
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 12,
  },
  locationText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  compassCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    marginBottom: 10,
  },
  compass: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 1,
    borderColor: COLORS.textInactive,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  point: {
    position: "absolute",
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: "600",
  },
  north: { top: 6 },
  south: { bottom: 6 },
  east: { right: 6 },
  west: { left: 6 },
  needle: {
    alignItems: "center",
    justifyContent: "center",
    width: 58,
    height: 58,
  },
  compassContent: {
    flex: 1,
    gap: 6,
  },
  direction: {
    fontSize: 22,
    color: COLORS.text,
    fontWeight: "700",
  },
  azimuth: {
    fontSize: 14,
    color: COLORS.primary,
  },
  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  notice: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  emptyBox: {
    padding: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
  },
  source: {
    marginTop: 10,
    fontSize: 11,
    color: COLORS.textInactive,
    lineHeight: 17,
  },
});
