import { useState } from "react";

import Ionicons from "@expo/vector-icons/Ionicons";

import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS } from "../constants/theme";

import { getCelestialImageSource } from "../lib/celestial/images";

const RARE_EVENT_TYPES = ["solar-eclipse", "lunar-eclipse", "meteor-shower", "transit"];

const EVENT_ICONS = {
  "solar-eclipse": "sunny-outline",
  "lunar-eclipse": "moon-outline",
  "meteor-shower": "sparkles-outline",
  transit: "planet-outline",
  opposition: "planet-outline",
  elongation: "planet-outline",
  "peak-magnitude": "sparkles-outline",
  "lunar-apsis": "moon-outline",
  "moon-phase": "moon-outline",
  season: "sunny-outline",
};

const MOON_PHASE_ICONS = {
  삭: "🌑",
  상현달: "🌓",
  보름달: "🌕",
  하현달: "🌗",
};

const RARE_COLOR = "#FBBF24";

function isRareEvent(event) {
  return RARE_EVENT_TYPES.includes(event.type);
}

function isSolarEvent(event) {
  return ["solar-eclipse", "transit"].includes(event.type);
}

function getEventKey(event) {
  return `${event.type}-${event.titleEn}-${event.date}`;
}

function getEventImage(event) {
  const imagePath =
    !event.visualKey || event.visualKey === "night-sky"
      ? "/images/home/hero.png"
      : `/images/celestial/detail/${event.visualKey}.webp`;

  return getCelestialImageSource({ image_url: imagePath }, "detail");
}

function EventIcon({ event }) {
  const moonIcon = event.type === "moon-phase" ? MOON_PHASE_ICONS[event.titleKo] : null;

  return (
    <View style={styles.eventIcon}>
      {moonIcon ? (
        <Text style={styles.moonIcon}>{moonIcon}</Text>
      ) : (
        <Ionicons
          name={EVENT_ICONS[event.type] || "sparkles-outline"}
          size={22}
          color={isRareEvent(event) ? RARE_COLOR : COLORS.primary}
        />
      )}
    </View>
  );
}

/* MAIN EVENT */

function MainEventCard({ event }) {
  const rare = isRareEvent(event);

  return (
    <View style={[styles.mainCard, rare && styles.rareCard]}>
      <View style={styles.imageWrapper}>
        <Image source={getEventImage(event)} style={styles.mainImage} resizeMode="cover" />

        {rare && (
          <View style={styles.rareBadge}>
            <Ionicons name="sparkles" size={12} color={RARE_COLOR} />

            <Text style={styles.rareBadgeText}>특별 이벤트</Text>
          </View>
        )}
      </View>

      <View style={styles.mainContent}>
        <Text style={[styles.eventDate, rare && styles.rareDate]}>{event.dateLabel}</Text>

        <Text style={styles.mainTitle}>{event.titleKo}</Text>

        <Text style={styles.eventNameEn}>{event.titleEn}</Text>

        <Text style={styles.eventDescription}>{event.description}</Text>
      </View>
    </View>
  );
}

/* SECONDARY EVENT */

function SecondaryEventCard({ event }) {
  const [expanded, setExpanded] = useState(false);

  const rare = isRareEvent(event);

  return (
    <View style={[styles.secondaryCard, rare && styles.rareCard]}>
      <Pressable
        onPress={() => setExpanded(prev => !prev)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={styles.secondaryRow}
      >
        <EventIcon event={event} />

        <View style={styles.secondaryContent}>
          <Text style={[styles.eventDate, rare && styles.rareDate]}>{event.dateLabel}</Text>

          <Text style={styles.secondaryTitle}>{event.titleKo}</Text>

          <Text style={styles.eventNameEn}>{event.titleEn}</Text>
        </View>

        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={16}
          color={COLORS.textMuted}
        />
      </Pressable>

      {expanded && <Text style={styles.expandedDescription}>{event.description}</Text>}
    </View>
  );
}

/* WEEKLY EVENTS */

export default function WeeklyEvents({ sky }) {
  const [showMore, setShowMore] = useState(false);

  const events = sky?.weeklyEvents || [];

  const mainEvent = events[0];

  const secondaryEvents = showMore ? events.slice(1) : events.slice(1, 3);

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>이번 주</Text>

      <Text style={styles.title}>주요 천문 이벤트</Text>

      {sky?.weeklyEventsStatus !== "ready" ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>천문 이벤트를 불러오지 못했습니다.</Text>
        </View>
      ) : !mainEvent ? (
        <View style={styles.emptyBox}>
          <Ionicons name="calendar-outline" size={28} color={COLORS.textMuted} />

          <Text style={styles.emptyText}>앞으로 7일간 예정된 주요 천문 이벤트가 없습니다.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          <MainEventCard event={mainEvent} />

          {secondaryEvents.map(event => (
            <SecondaryEventCard key={getEventKey(event)} event={event} />
          ))}

          {events.length > 3 && (
            <Pressable
              onPress={() => setShowMore(prev => !prev)}
              accessibilityRole="button"
              accessibilityState={{
                expanded: showMore,
              }}
              style={styles.moreButton}
            >
              <Text style={styles.moreText}>
                {showMore ? "접기" : `이벤트 더 보기 +${events.length - 3}`}
              </Text>

              <Ionicons
                name={showMore ? "chevron-up" : "chevron-down"}
                size={16}
                color={COLORS.textMuted}
              />
            </Pressable>
          )}
        </View>
      )}

      {events.some(isSolarEvent) && (
        <Text style={styles.safetyNotice}>
          태양을 맨눈이나 일반 선글라스로 직접 관측하지 마세요. 망원경과 쌍안경에는 광학기기 전면에
          장착하는 전용 태양 필터가 필요합니다.
        </Text>
      )}

      <Text style={styles.source}>
        한국 표준시(KST) 기준 · 실제 관측 가능 여부는 위치 및 기상 조건에 따라 달라집니다.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 28,
  },
  eyebrow: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "600",
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 16,
  },
  list: {
    gap: 10,
  },
  mainCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    overflow: "hidden",
  },
  rareCard: {
    borderColor: "#66512A",
  },
  imageWrapper: {
    position: "relative",
  },
  mainImage: {
    width: "100%",
    height: 145,
    backgroundColor: COLORS.black,
  },
  rareBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#332817",
  },
  rareBadgeText: {
    color: RARE_COLOR,
    fontSize: 11,
    fontWeight: "600",
  },
  mainContent: {
    padding: 14,
    gap: 6,
  },
  eventDate: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "600",
  },
  rareDate: {
    color: RARE_COLOR,
  },
  mainTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: COLORS.text,
  },
  eventNameEn: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  eventDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  secondaryCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
  },
  secondaryRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 12,
  },
  secondaryContent: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  secondaryTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },
  eventIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  moonIcon: {
    fontSize: 26,
  },
  expandedDescription: {
    marginHorizontal: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 21,
  },
  moreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  moreText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
    gap: 10,
    padding: 24,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
  },
  safetyNotice: {
    color: RARE_COLOR,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 12,
  },
  source: {
    color: COLORS.textInactive,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 12,
  },
});
