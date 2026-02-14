import { Tabs } from "expo-router";
import React from "react";

// Это layout для вкладок.
// По факту вкладка у нас одна, но expo-router требует Tabs,
// поэтому просто скрываем нижнюю панель.
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // убираем стандартный header
        tabBarStyle: {
          display: "none", // скрываем нижний таббар
        },
      }}
    >
      {/* Главный экран */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
        }}
      />
    </Tabs>
  );
}
