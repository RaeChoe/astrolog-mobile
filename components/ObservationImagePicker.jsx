import { useRef, useState } from "react";

import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";

import { COLORS } from "../constants/theme";

import { MAX_IMAGES, validateImage } from "../lib/observationImages";

export default function ObservationImagePicker({ images, onChange, disabled = false }) {
  const [errorMessage, setErrorMessage] = useState("");
  const [picking, setPicking] = useState(false);

  const pickingRef = useRef(false);

  async function handlePickImages() {
    if (disabled || pickingRef.current) return;

    setErrorMessage("");

    const remaining = MAX_IMAGES - images.length;

    if (remaining <= 0) {
      setErrorMessage("사진은 최대 5장까지 첨부할 수 있습니다.");
      return;
    }

    pickingRef.current = true;
    setPicking(true);

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 1,
      });

      if (result.canceled) return;

      const selected = [];

      for (const asset of result.assets) {
        try {
          validateImage(asset);

          selected.push(asset);
        } catch (error) {
          setErrorMessage(error.message);
        }
      }

      onChange(prev => [...prev, ...selected].slice(0, MAX_IMAGES));
    } catch (error) {
      console.error("사진 선택 오류:", error.message);
      setErrorMessage("사진을 불러오지 못했습니다.");
    } finally {
      pickingRef.current = false;
      setPicking(false);
    }
  }

  function handleRemoveImage(index) {
    onChange(prev => prev.filter((_, imageIndex) => imageIndex !== index));

    setErrorMessage("");
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>관측 사진</Text>

        <Text style={styles.hint}>
          {images.length} / {MAX_IMAGES}
        </Text>
      </View>

      <View style={styles.grid}>
        {images.map((image, index) => (
          <View key={`${image.uri}-${index}`} style={styles.imageContainer}>
            <Image source={{ uri: image.uri }} resizeMode="cover" style={styles.image} />

            <Pressable
              disabled={disabled || picking}
              onPress={() => handleRemoveImage(index)}
              style={styles.removeButton}
              accessibilityRole="button"
              accessibilityLabel={`${index + 1}번째 사진 제거`}
            >
              <Ionicons name="close" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        ))}

        {images.length < MAX_IMAGES && (
          <Pressable
            disabled={disabled || picking}
            onPress={handlePickImages}
            style={({ pressed }) => [
              styles.addButton,
              (pressed || disabled || picking) && {
                opacity: 0.6,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="관측 사진 추가"
          >
            <Ionicons name="image-outline" size={24} color={COLORS.primary} />

            <Text style={styles.addText}>사진 추가</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.hint}>JPG, PNG, WEBP · 장당 최대 5MB</Text>

      {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 10,
  },
  imageContainer: {
    width: "30%",
    height: 96,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  removeButton: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  addButton: {
    width: "30%",
    height: 96,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  addText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  hint: {
    color: COLORS.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  error: {
    color: "#F87171",
    fontSize: 12,
    lineHeight: 18,
  },
});
