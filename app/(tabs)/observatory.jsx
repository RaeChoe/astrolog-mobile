import Screen from "../../components/Screen";
import PlaceholderScreen from "../../components/PlaceholderScreen";

export default function ObservatoryPage() {
  return (
    <Screen>
      <PlaceholderScreen
        icon="person-circle-outline"
        title="My Observatory"
        description="나만의 관측 활동을 확인하세요."
      />
    </Screen>
  );
}
