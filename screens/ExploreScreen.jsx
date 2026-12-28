import { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";

import { COLORS } from "../constants/theme";

import CelestialCard from "../components/CelestialCard";

const celestialObjects = [
  {
    id: 1,
    catalog_name: "Moon",
    name_en: "Moon",
    name_ko: "달",
    image: require("../assets/celestial/moon.webp"),
  },
  {
    id: 2,
    catalog_name: "Saturn",
    name_en: "Saturn",
    name_ko: "토성",
    image: require("../assets/celestial/saturn.webp"),
  },
  {
    id: 3,
    catalog_name: "M31",
    name_en: "Andromeda Galaxy",
    name_ko: "안드로메다 은하",
    image: require("../assets/celestial/m31.webp"),
  },
  {
    id: 4,
    catalog_name: "M42",
    name_en: "Orion Nebula",
    name_ko: "오리온 성운",
    image: require("../assets/celestial/m42.webp"),
  },
  {
    id: 5,
    catalog_name: "Sirius",
    name_en: "Sirius",
    name_ko: "시리우스",
    image: require("../assets/celestial/sirius.jpg"),
  },
  {
    id: 6,
    catalog_name: "M45",
    name_en: "Pleiades",
    name_ko: "플레이아데스 성단",
    image: require("../assets/celestial/m45.webp"),
  },
];

export default function ExploreScreen() {
  const [searchTerm, setSearchTerm] = useState("");

  const search = searchTerm.trim().toLowerCase();

  const filteredObjects = celestialObjects.filter(object => {
    return (
      object.catalog_name.toLowerCase().includes(search) ||
      object.name_en.toLowerCase().includes(search) ||
      object.name_ko.toLowerCase().includes(search)
    );
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>CELESTIAL CATALOG</Text>

        <Text style={styles.title}>Explore the night sky.</Text>

        <Text style={styles.description}>밤하늘의 천체들을 탐색해보세요.</Text>

        <TextInput
          style={styles.searchInput}
          value={searchTerm}
          onChangeText={setSearchTerm}
          placeholder="천체 이름을 검색하세요..."
          placeholderTextColor={COLORS.textInactive}
          accessibilityLabel="천체 검색"
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />

        <Text style={styles.resultCount}>{filteredObjects.length}개의 천체</Text>
      </View>

      <FlatList
        data={filteredObjects}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <CelestialCard object={item} />}
        numColumns={2}
        columnWrapperStyle={styles.cardRow}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={styles.emptyText}>검색 결과가 없습니다.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  title: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: "bold",
    marginTop: 12,
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginTop: 8,
  },
  searchInput: {
    color: COLORS.text,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginTop: 24,
  },
  resultCount: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginVertical: 16,
  },
  cardRow: {
    gap: 12,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  emptyText: {
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 40,
  },
});
