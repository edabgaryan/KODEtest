import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from "@expo-google-fonts/inter";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { THEME } from "../src/theme";

export default function RootLayout() {
  // загружаем шрифты один раз при старте приложения
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  // пока шрифты не загрузились — показываем простой экран загрузки
  // иначе будет мигать текст без Inter
  if (!fontsLoaded) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="small" color={THEME.PURPLE_COLOR} />
      </View>
    );
  }

  // когда шрифты готовы — рендерим навигацию
  return <Stack screenOptions={{ headerShown: false }} />;
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
