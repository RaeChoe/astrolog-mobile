import { Stack } from "expo-router";
import { DarkTheme, ThemeProvider } from "expo-router/react-navigation";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { View } from "react-native";

import { COLORS } from "../constants/theme";

import { AuthProvider } from "../contexts/AuthContext";
import { LocationProvider } from "../contexts/LocationContext";

// 첫 화면이 준비될 때까지 스플래시 유지
SplashScreen.preventAutoHideAsync().catch(console.warn);

const appTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.text,
    border: COLORS.border,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={appTheme}>
      <AuthProvider>
        <LocationProvider>
          <View
            style={{
              flex: 1,
              backgroundColor: COLORS.background,
            }}
            onLayout={() => {
              SplashScreen.hideAsync().catch(console.warn);
            }}
          >
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: {
                  backgroundColor: COLORS.background,
                },
              }}
            />

            <StatusBar style="light" />
          </View>
        </LocationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
