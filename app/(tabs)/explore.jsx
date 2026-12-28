import { SafeAreaView } from "react-native-safe-area-context";

import ExploreScreen from "../../screens/ExploreScreen";

export default function ExplorePage() {
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{
        flex: 1,
        backgroundColor: "#080B16",
      }}
    >
      <ExploreScreen />
    </SafeAreaView>
  );
}
