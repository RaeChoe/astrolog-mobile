import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { COLORS } from "../constants/theme";
import { getCelestialObjects } from "../lib/celestial/objects";

export default function RootLayout() {
  useEffect(() => {
    async function testConnection() {
      try {
        const objects = await getCelestialObjects();

        console.log("Supabase 연결 성공");
        console.log("천체 개수:", objects.length);

        console.log("첫 번째 천체:", objects[0]?.name_ko);
      } catch (error) {
        console.error("Supabase 연결 오류:", error.message);
      }
    }

    testConnection();
  }, []);

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: COLORS.background,
          },
        }}
      />

      <StatusBar style="light" />
    </>
  );
}
