import { useRef, useState } from "react";

import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import CelestialPicker from "./CelestialPicker";
import ObservationImagePicker from "./ObservationImagePicker";

import { COLORS } from "../constants/theme";
import { EQUIPMENT_LABELS } from "../lib/observations";
import { getCelestialImageSource } from "../lib/celestial/images";

// 로컬 날짜·시간 문자열 생성
function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatLocalTime(date) {
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");

  return `${hour}:${minute}`;
}

// 날짜 및 시간 유효성 검사
function parseObservedAt(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return null;
  }

  const parsed = new Date(`${date}T${time}:00`);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  if (formatLocalDate(parsed) !== date || formatLocalTime(parsed) !== time) {
    return null;
  }

  return parsed.toISOString();
}

export default function ObservationForm({
  objects,
  initialObjectId = "",
  initialData = null,
  onSubmit,
  submitLabel = "관측 기록 저장",
}) {
  const initialDate = initialData?.observed_at ? new Date(initialData.observed_at) : new Date();

  const [objectId, setObjectId] = useState(
    String(initialData?.celestial_object_id ?? initialObjectId),
  );

  const [observedDate, setObservedDate] = useState(formatLocalDate(initialDate));

  const [observedTime, setObservedTime] = useState(formatLocalTime(initialDate));

  const [locationName, setLocationName] = useState(initialData?.location_name ?? "");

  const [equipment, setEquipment] = useState(initialData?.equipment ?? "");

  const [equipmentDetail, setEquipmentDetail] = useState(initialData?.equipment_detail ?? "");

  const [rating, setRating] = useState(initialData?.rating ?? 3);

  const [duration, setDuration] = useState(String(initialData?.duration_minutes ?? ""));

  const [note, setNote] = useState(initialData?.note ?? "");

  const [images, setImages] = useState(() =>
    (initialData?.images ?? []).map(image => ({
      ...image,
      uri: image.signedUrl,
      existing: true,
    })),
  );

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const savingRef = useRef(false);

  const selectedObject = objects.find(object => String(object.id) === objectId);

  function handleEquipmentChange(value) {
    setEquipment(value);

    if (value === "naked_eye") {
      setEquipmentDetail("");
    }
  }

  async function handleSubmit() {
    if (savingRef.current) return;

    setErrorMessage("");

    // 필수 입력값 검사
    if (!selectedObject) {
      setErrorMessage("관측한 천체를 선택해주세요.");
      return;
    }

    const observedAt = parseObservedAt(observedDate, observedTime);

    if (!observedAt) {
      setErrorMessage("관측 날짜와 시간을 확인해주세요.");
      return;
    }

    if (!locationName.trim()) {
      setErrorMessage("관측 장소를 입력해주세요.");
      return;
    }

    if (!Object.hasOwn(EQUIPMENT_LABELS, equipment)) {
      setErrorMessage("관측 장비를 선택해주세요.");
      return;
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setErrorMessage("만족도를 1~5점으로 선택해주세요.");
      return;
    }

    // 선택 입력값 검사
    if (duration.trim() !== "" && (!/^\d+$/.test(duration.trim()) || Number(duration) > 1440)) {
      setErrorMessage("관측 시간은 0~1440분으로 입력해주세요.");
      return;
    }

    savingRef.current = true;
    setSaving(true);

    const payload = {
      celestial_object_id: selectedObject.id,
      observed_at: observedAt,
      location_name: locationName.trim(),
      equipment,
      equipment_detail: equipment === "naked_eye" ? null : equipmentDetail.trim() || null,
      rating,
      duration_minutes: duration.trim() === "" ? null : Number(duration),
      note: note.trim() || null,
    };

    try {
      await onSubmit(payload, images);
    } catch {
      setErrorMessage("관측 기록을 저장하지 못했습니다. 다시 시도해주세요.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const inputProps = {
    placeholderTextColor: COLORS.textInactive,
    editable: !saving,
  };

  return (
    <View style={styles.form}>
      {/* 선택한 천체 미리보기 */}
      {selectedObject && (
        <View style={styles.targetCard}>
          <Image
            source={getCelestialImageSource(selectedObject)}
            style={styles.targetImage}
            resizeMode="cover"
            accessibilityLabel="선택한 천체 이미지"
          />

          <View style={styles.targetInfo}>
            <Text style={styles.hint}>관측 대상</Text>

            <Text style={styles.targetTitle}>
              {selectedObject.catalog_name || selectedObject.name_en || selectedObject.name_ko}
            </Text>

            <Text style={styles.hint}>{selectedObject.name_ko}</Text>
          </View>
        </View>
      )}

      {/* 관측 천체 */}
      <Field label="관측 천체" required>
        <CelestialPicker
          objects={objects}
          value={objectId}
          onChange={setObjectId}
          disabled={saving}
        />
      </Field>

      {/* 관측 일시 */}
      <Field label="관측 일시" required>
        <View style={styles.dateRow}>
          <TextInput
            {...inputProps}
            style={[styles.input, { flex: 3 }]}
            value={observedDate}
            onChangeText={setObservedDate}
            placeholder="YYYY-MM-DD"
            accessibilityLabel="관측 날짜"
            maxLength={10}
          />

          <TextInput
            {...inputProps}
            style={[styles.input, { flex: 2 }]}
            value={observedTime}
            onChangeText={setObservedTime}
            placeholder="HH:MM"
            accessibilityLabel="관측 시간"
            maxLength={5}
          />
        </View>

        <Text style={styles.hint}>24시간 기준으로 입력해주세요. 예: 22:30</Text>
      </Field>

      {/* 관측 장소 */}
      <Field label="관측 장소" required>
        <TextInput
          {...inputProps}
          style={styles.input}
          value={locationName}
          onChangeText={setLocationName}
          placeholder="예: 서울 천문대"
          accessibilityLabel="관측 장소"
          maxLength={150}
        />
      </Field>

      {/* 관측 장비 */}
      <Field label="관측 장비" required>
        <View style={styles.equipmentRow}>
          {Object.entries(EQUIPMENT_LABELS).map(([value, label]) => {
            const selected = equipment === value;

            return (
              <Pressable
                key={value}
                disabled={saving}
                onPress={() => handleEquipmentChange(value)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[styles.option, selected && styles.selectedOption]}
              >
                <Text style={[styles.optionText, selected && styles.selectedText]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Field>

      {/* 상세 장비 */}
      {!!equipment && equipment !== "naked_eye" && (
        <Field label="상세 장비">
          <TextInput
            {...inputProps}
            style={styles.input}
            value={equipmentDetail}
            onChangeText={setEquipmentDetail}
            placeholder="모델명, 렌즈, 배율 등"
            accessibilityLabel="상세 장비"
            maxLength={150}
          />
        </Field>
      )}

      {/* 별점 */}
      <Field label="관측 만족도" required>
        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map(value => (
            <Pressable
              key={value}
              disabled={saving}
              onPress={() => setRating(value)}
              accessibilityRole="button"
              accessibilityLabel={`${value}점`}
              accessibilityState={{
                selected: rating === value,
              }}
              style={styles.starButton}
            >
              <Ionicons
                name={value <= rating ? "star" : "star-outline"}
                size={28}
                color={COLORS.primary}
              />
            </Pressable>
          ))}

          <Text style={styles.hint}>{rating} / 5</Text>
        </View>
      </Field>

      {/* 관측 시간 */}
      <Field label="관측 시간 (분)">
        <TextInput
          {...inputProps}
          style={styles.input}
          value={duration}
          onChangeText={setDuration}
          placeholder="예: 30"
          keyboardType="number-pad"
          accessibilityLabel="관측 지속 시간"
          maxLength={4}
        />
      </Field>

      {/* 관측 메모 */}
      <Field label="관측 기록">
        <TextInput
          {...inputProps}
          style={[styles.input, styles.textarea]}
          value={note}
          onChangeText={setNote}
          placeholder="오늘 관측에서 기억하고 싶은 순간을 기록해보세요."
          accessibilityLabel="관측 메모"
          multiline
          textAlignVertical="top"
        />
      </Field>

      {/* 관측 사진 */}
      <ObservationImagePicker images={images} onChange={setImages} disabled={saving} />

      {errorMessage ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {errorMessage}
        </Text>
      ) : null}

      <Pressable
        onPress={handleSubmit}
        disabled={saving}
        accessibilityRole="button"
        accessibilityState={{ disabled: saving }}
        style={({ pressed }) => [styles.submit, (pressed || saving) && styles.pressed]}
      >
        {saving ? (
          <ActivityIndicator color={COLORS.background} />
        ) : (
          <Text style={styles.submitText}>{submitLabel}</Text>
        )}
      </Pressable>
    </View>
  );
}

// 공통 입력 필드
function Field({ label, required = false, children }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}

        {required && <Text style={styles.required}> *</Text>}
      </Text>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 20,
  },
  field: {
    gap: 8,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  required: {
    color: COLORS.primary,
  },
  input: {
    color: COLORS.text,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
    fontSize: 14,
  },
  textarea: {
    minHeight: 140,
    lineHeight: 22,
  },
  hint: {
    color: COLORS.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  targetCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
  },
  targetImage: {
    width: 76,
    height: 76,
    borderRadius: 10,
  },
  targetInfo: {
    flex: 1,
    gap: 4,
  },
  targetTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "bold",
  },
  dateRow: {
    flexDirection: "row",
    gap: 10,
  },
  equipmentRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  option: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
  },
  selectedOption: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  selectedText: {
    color: COLORS.background,
    fontWeight: "bold",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  starButton: {
    padding: 6,
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  error: {
    color: "#F87171",
    fontSize: 13,
    lineHeight: 20,
  },
  submit: {
    backgroundColor: COLORS.primary,
    minHeight: 48,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: "bold",
  },
  pressed: {
    opacity: 0.7,
  },
});
