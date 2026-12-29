import Ionicons from "@expo/vector-icons/Ionicons";

import { StyleSheet, Text, View } from "react-native";

import { COLORS } from "../constants/theme";

export function getScoreColor(score) {
  if (score >= 4) return "#4ADE80";
  if (score === 3) return "#FBBF24";
  if (score >= 1) return "#F87171";

  return COLORS.textMuted;
}

export default function WeatherCard({
  label,
  value,
  sub,
  icon,
  symbol,
  color = COLORS.primary,
  score,
}) {
  const hasScore = Number.isFinite(score) && score >= 1 && score <= 5;

  const scoreColor = getScoreColor(score);

  return (
    <View style={styles.card}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>

        {symbol && <Ionicons name={symbol} size={19} color={color} />}
      </View>

      <View style={styles.valueRow}>
        {icon ? <Text style={styles.icon}>{icon}</Text> : null}

        <View style={styles.valueContent}>
          <Text
            style={[styles.value, icon && styles.compactValue, hasScore && { color: scoreColor }]}
          >
            {value}
          </Text>

          {sub ? <Text style={styles.sub}>{sub}</Text> : null}
        </View>
      </View>

      {hasScore && (
        <View
          style={styles.scoreTrack}
          accessible
          accessibilityLabel={`관측 적합도 ${score}점, 5점 만점`}
        >
          {Array.from({ length: 5 }, (_, index) => (
            <View
              key={index}
              style={[
                styles.scoreSegment,
                {
                  backgroundColor: index < score ? scoreColor : COLORS.border,
                },
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: "45%",
    flexGrow: 1,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    minHeight: 90,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: 10,
  },
  label: {
    flexShrink: 1,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  icon: {
    fontSize: 30,
  },
  valueContent: {
    flex: 1,
    minWidth: 0,
  },
  value: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
  },
  compactValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  sub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  scoreTrack: {
    flexDirection: "row",
    gap: 4,
    marginTop: 10,
  },
  scoreSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
});
