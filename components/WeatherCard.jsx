import { StyleSheet, Text, View } from "react-native";

import { COLORS } from "../constants/theme";

export default function WeatherCard({ label, value, sub, icon }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.valueRow}>
        {icon ? <Text style={styles.icon}>{icon}</Text> : null}

        <View style={styles.valueContent}>
          <Text style={[styles.value, icon && styles.compactValue]}>{value}</Text>

          {sub ? <Text style={styles.sub}>{sub}</Text> : null}
        </View>
      </View>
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
  label: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 8,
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
});
