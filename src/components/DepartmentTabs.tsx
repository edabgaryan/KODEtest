import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { DepartmentKey } from "../api/users";
import { Fonts, THEME } from "../theme";
import { DEPARTMENTS } from "../utils/departments";

// горизонтальные вкладки департаментов
export function DepartmentTabs({
  value,
  onChange,
}: {
  value: DepartmentKey;
  onChange: (v: DepartmentKey) => void;
}) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {DEPARTMENTS.map((item) => {
          const isActive = item.key === value;

          return (
            <Pressable
              key={item.key}
              onPress={() => onChange(item.key)}
              style={styles.tab}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {item.label}
              </Text>

              {isActive && <View style={styles.activeLine} />}
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.bottomLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 28,
    marginBottom: 10,
  },

  row: {
    paddingHorizontal: 16,
    gap: 24,
  },

  tab: {
    paddingBottom: 10,
    alignItems: "center",
  },

  tabText: {
    fontSize: 18,
    fontFamily: Fonts.medium,
    color: "#97979B", // цвет неактивной вкладки
  },

  tabTextActive: {
    color: "#111", // активная вкладка — чёрная
  },

  activeLine: {
    position: "absolute",
    bottom: 0,
    height: 3,
    width: "100%",
    backgroundColor: THEME.PURPLE_COLOR, // используем из темы
    borderRadius: 2,
  },

  bottomLine: {
    height: 1,
    backgroundColor: "#E5E5EA",
    marginHorizontal: -16, // чтобы линия шла на всю ширину экрана
  },
});
