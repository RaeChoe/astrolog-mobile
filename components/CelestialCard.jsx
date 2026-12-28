import { Image, StyleSheet, Text, View } from "react-native";

import { COLORS } from "../constants/theme";

export default function CelestialCard({ object }) {
  return (
    <View style={styles.card}>
      <Image source={object.image} style={styles.image} resizeMode="cover" />

      <View style={styles.content}>
        <Text style={styles.name}>{object.catalog_name}</Text>

        <Text style={styles.nameKo}>{object.name_ko}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    maxWidth: "50%",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 150,
    backgroundColor: COLORS.black,
  },
  content: {
    padding: 12,
    gap: 4,
  },
  name: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "bold",
  },
  nameKo: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
});
