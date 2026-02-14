import { useRouter, type Href } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Fonts } from "../theme";

import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { ApiUser } from "../api/users";
import { formatBirthdayShortRu } from "../utils/date";
import { getDepartmentLabel } from "../utils/departments";

export function EmployeeRow({
  item,
  showBirthday,
}: {
  item: ApiUser;
  showBirthday?: boolean;
}) {
  const router = useRouter();

  // если картинка не загрузилась — показываем инициалы
  const [imageError, setImageError] = useState(false);

  // когда меняется элемент (скроллим/фильтруем/перерисовали список) —
  // сбрасываем ошибку картинки, чтобы у нового юзера аватарка снова пыталась грузиться
  useEffect(() => {
    setImageError(false);
  }, [item.id]);

  const initials =
    (item.firstName?.[0]?.toUpperCase() ?? "") +
    (item.lastName?.[0]?.toUpperCase() ?? "");

  const depLabel = useMemo(() => {
    return getDepartmentLabel(item.department);
  }, [item.department]);

  // если api.lorem.space часто не грузит — подменяем на стабильный pravatar
  const avatarUri = useMemo(() => {
    const u = item.avatarUrl ?? "";
    if (!u || u.includes("api.lorem.space")) {
      return `https://i.pravatar.cc/120?u=${item.id}`;
    }
    return u;
  }, [item.avatarUrl, item.id]);

  const onOpen = () => {
    // на web иногда ругается на aria-hidden + focus, поэтому просто снимаем фокус
    if (Platform.OS === "web") {
      (document.activeElement as HTMLElement | null)?.blur?.();
    }

    router.push({
      pathname: "/user/[id]",
      params: { id: item.id },
    } as Href);
  };

  return (
    <Pressable onPress={onOpen} style={styles.row}>
      <View style={styles.avatar}>
        {!imageError ? (
          <Image
            source={{ uri: avatarUri }}
            style={styles.avatarImg}
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.fallback}>
            <Text style={styles.initials}>{initials}</Text>
          </View>
        )}
      </View>

      <View style={{ flex: 1 }}>
        <View style={styles.topLine}>
          <Text style={styles.name} numberOfLines={1}>
            {item.firstName} {item.lastName}
          </Text>

          <Text style={styles.tag} numberOfLines={1}>
            {item.userTag}
          </Text>
        </View>

        <Text style={styles.sub} numberOfLines={1}>
          {item.position} · {depLabel}
        </Text>
      </View>

      {showBirthday ? (
        <Text style={styles.bday}>{formatBirthdayShortRu(item.birthday)}</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 10,
    alignItems: "center",
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F2F2F7",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImg: { width: 44, height: 44 },
  fallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E5E5EA",
  },
  initials: { fontFamily: Fonts.bold, color: "#111" },

  topLine: { flexDirection: "row", gap: 8, alignItems: "baseline" },

  name: {
    flexShrink: 1,
    fontSize: 16,
    fontFamily: Fonts.medium,
    color: "#111",
  },

  tag: {
    flexShrink: 1,
    fontSize: 16,
    color: "#97979B",
    fontFamily: Fonts.regular,
  },

  sub: {
    marginTop: 2,
    fontSize: 13,
    color: "#8E8E93",
    fontFamily: Fonts.regular,
  },

  bday: {
    marginLeft: 8,
    fontSize: 15,
    color: "#55555C",
    fontFamily: Fonts.regular,
  },
});
