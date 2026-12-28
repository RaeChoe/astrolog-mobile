import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { COLORS } from "../constants/theme";

const FILTERS = [
  { value: "all", label: "전체" },
  { value: "solar_system", label: "태양계" },
  { value: "star", label: "별" },
  { value: "cluster", label: "성단" },
  { value: "nebula", label: "성운" },
  { value: "galaxy", label: "은하" },
];

export default function CategoryFilter({
  activeFilter,
  onChange,
  disabled = false,
  filters = FILTERS,
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {filters.map(filter => {
        const isActive = activeFilter === filter.value;

        return (
          <Pressable
            key={filter.value}
            onPress={() => onChange(filter.value)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{
              selected: isActive,
              disabled: disabled,
            }}
            style={({ pressed }) => [
              styles.chip,
              isActive && styles.activeChip,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.label, isActive && styles.activeLabel]}>{filter.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  activeChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 14,
    fontWeight: "500",
  },
  activeLabel: {
    color: COLORS.background,
    fontWeight: "bold",
  },
  pressed: {
    opacity: 0.7,
  },
});
