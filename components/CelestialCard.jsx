import { Image, StyleSheet, Text, View } from "react-native";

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
    backgroundColor: "#111827",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1E293B",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 150,
    backgroundColor: "#000000",
  },
  content: {
    padding: 12,
    gap: 4,
  },
  name: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
  nameKo: {
    color: "#94A3B8",
    fontSize: 13,
  },
});
