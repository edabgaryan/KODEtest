// app/user/[id].tsx
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PhoneIcon } from "../../src/components/icons/PhoneIcon";

import type { ApiUser } from "../../src/api/users";
import { fetchUsers } from "../../src/api/users";
import { Fonts, THEME } from "../../src/theme";
import { formatAgeRu, formatBirthdayFullRu } from "../../src/utils/date";

// маленький спиннер: серый круг + фиолетовая дуга
function PurpleSpinner({ spinning }: { spinning: boolean }) {
  const rotate = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!spinning) return;

    // если не сбрасывать, иногда после ре-рендера может казаться "быстрее"
    rotate.setValue(0);

    const loop = Animated.loop(
      Animated.timing(rotate, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    loop.start();
    return () => loop.stop();
  }, [spinning, rotate]);

  const spin = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View style={styles.spinnerWrap}>
      <View style={styles.spinnerBase} />
      <Animated.View
        style={[styles.spinnerArc, { transform: [{ rotate: spin }] }]}
      />
    </View>
  );
}

export default function UserDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();

  const id = typeof params.id === "string" ? params.id : undefined;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<ApiUser | null>(null);
  const [imageError, setImageError] = useState(false);

  React.useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        setUser(null);

        // по-простому: грузим all и находим по id
        const list = await fetchUsers("all");
        const found = list.find((u) => u.id === id) ?? null;

        if (!mounted) return;

        if (!found) {
          setError("Пользователь не найден");
          setUser(null);
        } else {
          setUser(found);
        }
      } catch (e: any) {
        if (!mounted) return;
        setError(e?.message ?? "Ошибка загрузки");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }

    if (id) load();
    else {
      setLoading(false);
      setError("Некорректный id");
    }

    return () => {
      mounted = false;
    };
  }, [id]);

  // если переходим между людьми — сбрасываем флаг ошибки картинки
  React.useEffect(() => {
    setImageError(false);
  }, [user?.id]);

  const initials =
    (user?.firstName?.[0]?.toUpperCase() ?? "") +
    (user?.lastName?.[0]?.toUpperCase() ?? "");

  // если api.lorem.space не работает — подменяем на pravatar
  const avatarUri = useMemo(() => {
    if (!user) return "";
    const u = user.avatarUrl ?? "";
    if (!u || u.includes("api.lorem.space")) {
      return `https://i.pravatar.cc/240?u=${user.id}`;
    }
    return u;
  }, [user]);

  const bdayText = useMemo(() => {
    if (!user?.birthday) return "";
    return formatBirthdayFullRu(user.birthday);
  }, [user?.birthday]);

  const ageText = useMemo(() => {
    if (!user?.birthday) return "";
    return formatAgeRu(user.birthday);
  }, [user?.birthday]);

  const call = async () => {
    if (!user?.phone) return;
    const url = `tel:${user.phone}`;
    const can = await Linking.canOpenURL(url);
    if (can) Linking.openURL(url);
  };

  const onBack = () => {
    // web иногда ругается на фокус, поэтому просто убираем его
    if (Platform.OS === "web") {
      (document.activeElement as HTMLElement | null)?.blur?.();
    }

    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  // чтобы JSX был чище — просто делаем один флаг
  const showHeaderUser = !loading && !error && !!user;

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.headerBg}>
        <Pressable onPress={onBack} style={styles.backBtn} hitSlop={12}>
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>

        {showHeaderUser ? (
          <View style={styles.headerContent}>
            <View style={styles.avatarWrap}>
              {!imageError && avatarUri ? (
                <Image
                  source={{ uri: avatarUri }}
                  style={styles.avatarImg}
                  onError={() => setImageError(true)}
                />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.initials}>{initials}</Text>
                </View>
              )}
            </View>

            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>
                {user!.firstName} {user!.lastName}
              </Text>
              <Text style={styles.userTag} numberOfLines={1}>
                {user!.userTag}
              </Text>
            </View>

            <Text style={styles.position} numberOfLines={1}>
              {user!.position}
            </Text>
          </View>
        ) : null}
      </View>

      {loading ? (
        <View style={styles.center}>
          <PurpleSpinner spinning />
          <Text style={styles.hint}>Загрузка...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.err}>{error}</Text>
        </View>
      ) : !user ? (
        <View style={styles.center}>
          <Text style={styles.err}>Нет данных</Text>
        </View>
      ) : (
        <View style={styles.info}>
          <View style={styles.infoRow}>
            <View style={styles.leftRow}>
              <Text style={styles.icon}>☆</Text>
              <Text style={styles.infoText}>{bdayText}</Text>
            </View>
            <Text style={styles.rightText}>{ageText}</Text>
          </View>

          <View style={styles.divider} />

          <Pressable onPress={call} style={styles.infoRow}>
            <View style={styles.leftRow}>
              <PhoneIcon size={22} color="#111" />
              <Text style={styles.infoText}>{user.phone}</Text>
            </View>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },

  // Header
  headerBg: {
    backgroundColor: "#F7F7F8",
    paddingBottom: 16,
  },

  backBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 6,
  },
  backArrow: {
    fontSize: 28,
    lineHeight: 30,
    color: "#111",
    fontFamily: Fonts.medium,
  },

  headerContent: {
    alignItems: "center",
    paddingTop: 6,
  },

  avatarWrap: {
    width: 104,
    height: 104,
    borderRadius: 52,
    overflow: "hidden",
    backgroundColor: "#EDEDF0",
    alignItems: "center",
    justifyContent: "center",

    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  avatarImg: { width: 104, height: 104 },
  avatarFallback: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E5E5EA",
  },
  initials: { fontSize: 28, color: "#111", fontFamily: Fonts.bold },

  nameRow: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  name: {
    fontSize: 24,
    color: "#111",
    fontFamily: Fonts.bold,
  },
  userTag: {
    fontSize: 16,
    color: "#97979B",
    fontFamily: Fonts.regular,
  },
  position: {
    marginTop: 6,
    fontSize: 14,
    color: "#97979B",
    fontFamily: Fonts.regular,
  },

  // Info
  info: { backgroundColor: "#fff" },

  infoRow: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  leftRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  icon: {
    width: 24,
    textAlign: "center",
    fontSize: 20,
    color: "#111",
  },

  infoText: {
    fontSize: 16,
    color: "#111",
    fontFamily: Fonts.medium,
  },

  rightText: {
    fontSize: 16,
    color: "#97979B",
    fontFamily: Fonts.regular,
  },

  divider: {
    marginLeft: 16,
    height: 1,
    backgroundColor: "#EDEDF0",
  },

  // States
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  hint: { marginTop: 10, color: "#8E8E93", fontFamily: Fonts.regular },
  err: { color: "#ff3b30", fontFamily: Fonts.bold, textAlign: "center" },

  // Spinner
  spinnerWrap: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  spinnerBase: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: "#ECECF0",
  },
  spinnerArc: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: "transparent",
    borderTopColor: THEME.PURPLE_COLOR,
  },
});
