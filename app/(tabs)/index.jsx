import { SafeAreaView } from "react-native-safe-area-context";

import TodayScreen from "../../screens/TodayScreen";

export default function TodayPage() {
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{
        flex: 1,
        backgroundColor: "#080B16",
      }}
    >
      <TodayScreen />
    </SafeAreaView>
  );
}
