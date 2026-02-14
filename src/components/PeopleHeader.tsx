import React from "react";
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import type { DepartmentKey } from "../api/users";
import { Fonts } from "../theme";
import type { SortMode } from "../utils/sort";
import { DepartmentTabs } from "./DepartmentTabs";

export function PeopleHeader({
  query,
  onQueryChange,
  department,
  onDepartmentChange,
  onOpenSort,
  sortMode,
}: {
  query: string;
  onQueryChange: (v: string) => void;
  department: DepartmentKey;
  onDepartmentChange: (v: DepartmentKey) => void;
  onOpenSort: () => void;
  sortMode: SortMode;
}) {
  const isSortActive = sortMode !== "alphabet";
  const activeColor = isSortActive ? "#6534FF" : "#B0B0B5";

  const openSort = () => {
    // если человек печатает, то сначала убираем клавиатуру
    Keyboard.dismiss();

    if (Platform.OS === "web") {
      (document.activeElement as HTMLElement | null)?.blur?.();
    }

    onOpenSort();
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.searchContainer}>
        <View style={styles.searchIcon}>
          <View style={[styles.searchCircle, { borderColor: activeColor }]} />
          <View
            style={[styles.searchHandle, { backgroundColor: activeColor }]}
          />
        </View>

        <TextInput
          value={query}
          onChangeText={onQueryChange}
          placeholder="Введи имя, тег, почту..."
          placeholderTextColor="#B0B0B5"
          style={styles.input}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />

        {/* Иконка сортировки */}
        <Pressable onPress={openSort} style={styles.filterIcon} hitSlop={10}>
          <View style={styles.filterRow}>
            <View
              style={[styles.filterDot, { backgroundColor: activeColor }]}
            />
            <View
              style={[styles.filterLineTop, { backgroundColor: activeColor }]}
            />
          </View>

          <View style={styles.filterRow}>
            <View
              style={[styles.filterDotMid, { backgroundColor: activeColor }]}
            />
            <View
              style={[styles.filterLineMid, { backgroundColor: activeColor }]}
            />
          </View>

          <View style={styles.filterRow}>
            <View
              style={[styles.filterDotBot, { backgroundColor: activeColor }]}
            />
            <View
              style={[styles.filterLineBot, { backgroundColor: activeColor }]}
            />
          </View>
        </Pressable>
      </View>

      {/* Табы департаментов */}
      <DepartmentTabs value={department} onChange={onDepartmentChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },

  // Поиск
  searchContainer: {
    height: 56,
    borderRadius: 28,
    backgroundColor: "#F3F3F6",
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
  },

  // Лупа
  searchIcon: {
    width: 22,
    height: 22,
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  searchCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: "#B0B0B5",
  },

  searchHandle: {
    position: "absolute",
    width: 9,
    height: 2.5,
    backgroundColor: "#B0B0B5",
    bottom: 2,
    right: 0,
    transform: [{ rotate: "45deg" }],
    borderRadius: 2,
  },

  input: {
    flex: 1,
    fontSize: 18,
    fontFamily: Fonts.medium,
    color: "#111",
  },

  // Сортировка
  filterIcon: {
    marginLeft: 12,
    justifyContent: "center",
    gap: 6,
  },

  filterRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  // Точки
  filterDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginRight: 6,
  },

  filterDotMid: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginRight: 6,
    marginLeft: 6,
  },

  filterDotBot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginRight: 6,
    marginLeft: 12,
  },

  // Линии
  filterLineTop: {
    width: 24,
    height: 4,
    borderRadius: 6,
  },

  filterLineMid: {
    width: 18,
    height: 4,
    borderRadius: 6,
  },

  filterLineBot: {
    width: 12,
    height: 4,
    borderRadius: 6,
  },
});
