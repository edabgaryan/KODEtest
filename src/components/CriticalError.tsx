import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Fonts } from "../theme";

// экран критической ошибки показывается если нет интернета или API вернул ошибку
export function CriticalError({
  title = "Какой-то сверхразум всё сломал",
  subtitle = "Постараемся быстро починить",
  onRetry,
}: {
  title?: string;
  subtitle?: string;
  onRetry: () => void;
}) {
  return (
    <View style={styles.container}>
      <Image source={require("../assets/alien.png")} style={styles.image} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <Pressable onPress={onRetry} style={styles.button}>
        <Text style={styles.buttonText}>Попробовать снова</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#fff",
  },

  image: {
    width: 56,
    height: 56,
    resizeMode: "contain",
    marginBottom: 16,
  },

  title: {
    fontSize: 17,
    fontFamily: Fonts.semiBold,
    color: "#111",
    textAlign: "center",
  },

  subtitle: {
    marginTop: 12,
    fontSize: 15,
    color: "#97979B",
    textAlign: "center",
    fontFamily: Fonts.regular,
  },

  button: {
    marginTop: 20,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  buttonText: {
    fontSize: 16,
    color: "#6534FF",
    fontFamily: Fonts.semiBold,
  },
});
