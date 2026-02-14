import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Fonts } from "../theme";
import type { SortMode } from "../utils/sort";

const PURPLE = "#6534FF";
const BACKDROP = "rgba(0,0,0,0.35)";
const RADIUS = 20;

// - visible приходит от родителя
// - но мы сами держим mounted, чтобы закрытие успевало анимироваться
export function SortSheet({
  visible,
  value,
  onClose,
  onChange,
}: {
  visible: boolean;
  value: SortMode;
  onClose: () => void;
  onChange: (v: SortMode) => void;
}) {
  const insets = useSafeAreaInsets();

  const [mounted, setMounted] = useState(visible);

  const translateY = useRef(new Animated.Value(260)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  const openAnim = useMemo(
    () =>
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 110,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 140,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    [backdropOpacity, translateY],
  );

  const closeAnim = useMemo(
    () =>
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 90,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 260,
          duration: 120,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    [backdropOpacity, translateY],
  );

  useEffect(() => {
    if (visible) {
      // если родитель открыл — монтируем и открываем
      setMounted(true);
      openAnim.start();
    } else if (mounted) {
      // если родитель закрыл — анимируем и потом размонтируем
      closeAnim.start(() => setMounted(false));
    }
  }, [visible, mounted, openAnim, closeAnim]);

  // закрытие по тапу/кнопке
  const requestClose = () => {
    Keyboard.dismiss();

    closeAnim.start(() => {
      setMounted(false);
      onClose();
    });
  };

  const pick = (v: SortMode) => {
    onChange(v);
    requestClose(); // по ТЗ: выбрал — модалка закрылась
  };

  if (!mounted) return null;

  return (
    <View style={styles.overlay}>
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
      <Pressable style={StyleSheet.absoluteFill} onPress={requestClose} />

      <Animated.View
        style={[
          styles.sheet,
          {
            transform: [{ translateY }],
            paddingBottom: 14 + insets.bottom,
          },
        ]}
      >
        <View style={styles.handleWrap}>
          <View style={styles.handle} />
        </View>

        <Text style={styles.title}>Сортировка</Text>

        <Pressable style={styles.row} onPress={() => pick("alphabet")}>
          <Radio checked={value === "alphabet"} />
          <Text style={styles.rowText}>По алфавиту</Text>
        </Pressable>

        <Pressable style={styles.row} onPress={() => pick("birthday")}>
          <Radio checked={value === "birthday"} />
          <Text style={styles.rowText}>По дню рождения</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

function Radio({ checked }: { checked: boolean }) {
  return (
    <View
      style={[styles.radio, checked ? styles.radioChecked : styles.radioOff]}
    >
      {checked ? <View style={styles.radioHole} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
    justifyContent: "flex-end",
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: BACKDROP,
  },

  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: RADIUS,
    borderTopRightRadius: RADIUS,
    paddingTop: 10,
    paddingHorizontal: 16,
  },

  handleWrap: { alignItems: "center", paddingBottom: 6 },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#C7C7CC",
    opacity: 0.75,
  },

  title: {
    textAlign: "center",
    fontSize: 20,
    lineHeight: 24,
    fontFamily: Fonts.bold,
    color: "#111",
    marginTop: 6,
    marginBottom: 10,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  rowText: {
    marginLeft: 14,
    fontSize: 17,
    lineHeight: 22,
    fontFamily: Fonts.bold,
    color: "#111",
  },

  radio: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  radioChecked: {
    backgroundColor: PURPLE,
  },

  radioHole: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#fff",
  },

  radioOff: {
    backgroundColor: "#fff",
    borderWidth: 4,
    borderColor: PURPLE,
  },
});
