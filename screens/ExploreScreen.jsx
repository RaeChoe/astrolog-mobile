import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { COLORS } from "../constants/theme";
import { getCelestialObjects } from "../lib/celestial/objects";

import CelestialCard from "../components/CelestialCard";
import CategoryFilter from "../components/CategoryFilter";

export default function ExploreScreen() {
  const router = useRouter();
  const listRef = useRef(null);

  const [objects, setObjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Supabase 데이터 조회
  useEffect(() => {
    let active = true;

    async function loadObjects() {
      setLoading(true);
      setError(false);

      try {
        const data = await getCelestialObjects();

        if (active) {
          setObjects(data);
        }
      } catch (error) {
        console.error("천체 조회 오류:", error);

        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadObjects();

    return () => {
      active = false;
    };
  }, [retryCount]);

  // 목록 최상단으로 이동
  function scrollToTop() {
    listRef.current?.scrollToOffset({
      offset: 0,
      animated: false,
    });
  }

  // 검색어 변경
  function handleSearchChange(value) {
    setSearchTerm(value);
    scrollToTop();
  }

  // 카테고리 변경
  function handleFilterChange(value) {
    setActiveFilter(value);
    scrollToTop();
  }

  // 검색 + 카테고리 필터
  const search = searchTerm.trim().toLowerCase();

  const filteredObjects = objects.filter(object => {
    const matchesSearch = [object.catalog_name, object.name_en, object.name_ko].some(name =>
      (name ?? "").toLowerCase().includes(search),
    );

    let matchesFilter = true;

    if (activeFilter === "solar_system") {
      matchesFilter = object.collection_group === "solar_system";
    } else if (activeFilter !== "all") {
      matchesFilter = object.type === activeFilter;
    }

    return matchesSearch && matchesFilter;
  });

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={loading || error ? [] : filteredObjects}
        keyExtractor={item => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.cardRow}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>CELESTIAL CATALOG</Text>

            <Text style={styles.title}>Explore the night sky.</Text>

            <Text style={styles.description}>밤하늘의 천체들을 탐색해보세요.</Text>

            <TextInput
              style={styles.searchInput}
              value={searchTerm}
              onChangeText={handleSearchChange}
              placeholder="천체 이름을 검색하세요..."
              placeholderTextColor={COLORS.textInactive}
              accessibilityLabel="천체 검색"
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              editable={!error}
            />

            <View style={styles.filterContainer}>
              <CategoryFilter
                activeFilter={activeFilter}
                onChange={handleFilterChange}
                disabled={loading || error}
              />
            </View>

            <Text style={styles.resultCount}>
              {loading
                ? "불러오는 중..."
                : error
                  ? "조회 실패"
                  : `${filteredObjects.length}개의 천체`}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <CelestialCard
            object={item}
            onPress={() =>
              router.push({
                pathname: "/objects/[id]",
                params: {
                  id: String(item.id),
                },
              })
            }
          />
        )}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color={COLORS.primary} />
          ) : error ? (
            <Pressable onPress={() => setRetryCount(prev => prev + 1)} accessibilityRole="button">
              <Text style={styles.emptyText}>
                천체 정보를 불러오지 못했습니다.
                {"\n\n"}다시 시도하기
              </Text>
            </Pressable>
          ) : (
            <Text style={styles.emptyText}>
              검색 결과가 없습니다.
              {"\n"}다른 검색어나 필터를 선택해보세요.
            </Text>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 16,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  title: {
    color: COLORS.text,
    fontSize: 26,
    fontWeight: "bold",
    marginTop: 8,
  },
  description: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 6,
  },
  searchInput: {
    color: COLORS.text,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    fontSize: 14,
    marginTop: 16,
  },
  filterContainer: {
    marginTop: 10,
  },
  resultCount: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 10,
    marginBottom: 2,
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
    lineHeight: 24,
  },
});
