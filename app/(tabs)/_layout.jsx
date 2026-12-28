import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

import { COLORS } from "../../constants/theme";

const TAB_ITEMS = [
  {
    name: "index",
    label: "Today",
    icon: "moon-outline",
  },
  {
    name: "explore",
    label: "Explore",
    icon: "search-outline",
  },
  {
    name: "observations",
    label: "Records",
    icon: "book-outline",
  },
  {
    name: "collection",
    label: "Collection",
    icon: "grid-outline",
  },
  {
    name: "observatory",
    label: "My",
    icon: "person-circle-outline",
  },
];

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textInactive,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontSize: 10,
        },
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
        },
      }}
    >
      {TAB_ITEMS.map(item => (
        <Tabs.Screen
          key={item.name}
          name={item.name}
          options={{
            title: item.label,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={item.icon} color={color} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
