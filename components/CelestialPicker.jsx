import { useState } from "react";

import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import Screen from "./Screen";
import { COLORS } from "../constants/theme";

export default function CelestialPicker({ objects, value, onChange, disabled = false }) {
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");

  const selectedObject = objects.find(object => String(object.id) === String(value));

  const keyword = search.trim().toLowerCase();

  const filteredObjects = objects.filter(object =>
    [object.catalog_name, object.name_en, object.name_ko].some(name =>
      (name ?? "").toLowerCase().includes(keyword),
    ),
  );

  function closeModal() {
    setVisible(false);
    setSearch("");
  }

  function handleSelect(object) {
    onChange(String(object.id));
    closeModal();
  }

  function getTitle(object) {
    return object.catalog_name || object.name_en || object.name_ko;
  }

  return (
    <>
      {/* 천체 선택 버튼 */}
      <Pressable
        style={styles.trigger}
        onPress={() => setVisible(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel="관측 천체 선택"
      >
        <Text style={[styles.triggerText, !selectedObject && styles.placeholder]} numberOfLines={1}>
          {selectedObject
            ? `${getTitle(selectedObject)} · ${selectedObject.name_ko || ""}`
            : "천체를 선택하세요"}
        </Text>

        <Ionicons name="chevron-down" size={20} color={COLORS.textMuted} />
      </Pressable>

      {/* 천체 선택 모달 */}
      <Modal visible={visible} animationType="slide" onRequestClose={closeModal}>
        <Screen edges={["top", "left", "right", "bottom"]}>
          <View style={styles.header}>
            <Text style={styles.title}>천체 선택</Text>

            <Pressable
              onPress={closeModal}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="닫기"
            >
              <Ionicons name="close" size={26} color={COLORS.text} />
            </Pressable>
          </View>

          <TextInput
            value={search}
            onChangeText={setSearch}
            style={styles.search}
            placeholder="천체 이름 검색..."
            placeholderTextColor={COLORS.textInactive}
            accessibilityLabel="천체 검색"
            autoCorrect={false}
          />

          <FlatList
            data={filteredObjects}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const selected = String(item.id) === String(value);

              return (
                <Pressable
                  onPress={() => handleSelect(item)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[styles.option, selected && styles.selectedOption]}
                >
                  <View style={styles.optionInfo}>
                    <Text style={styles.optionTitle}>{getTitle(item)}</Text>

                    <Text style={styles.optionName}>{item.name_ko}</Text>
                  </View>

                  {selected && (
                    <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
                  )}
                </Pressable>
              );
            }}
            ListEmptyComponent={<Text style={styles.empty}>검색 결과가 없습니다.</Text>}
          />
        </Screen>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  triggerText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
  },
  placeholder: {
    color: COLORS.textInactive,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: COLORS.text,
  },
  closeButton: {
    padding: 10,
  },
  search: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    fontSize: 14,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 8,
  },
  option: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
  },
  selectedOption: {
    borderColor: COLORS.primary,
  },
  optionInfo: {
    flex: 1,
    gap: 4,
  },
  optionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "bold",
  },
  optionName: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  empty: {
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 32,
  },
});
