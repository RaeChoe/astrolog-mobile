import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { COLORS } from "../constants/theme";

export default function PlaceholderScreen({ icon, title, description }) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={48} color={COLORS.primary} />

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 14,
    textAlign: "center",
  },
});
