import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Image,
  Keyboard,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { THEME } from "../theme";

import { fetchUsers, type ApiUser, type DepartmentKey } from "../api/users";
import { CriticalError } from "../components/CriticalError";
import { EmployeeRow } from "../components/EmployeeRow";
import { PeopleHeader } from "../components/PeopleHeader";
import { SortSheet } from "../components/SortSheet";

import { filterBySearch } from "../utils/search";
import { buildBirthdayList, sortUsers, type SortMode } from "../utils/sort";
import { useDebouncedValue } from "../utils/useDebouncedValue";

const PURPLE = THEME.PURPLE_COLOR;

// ключи для AsyncStorage (чисто чтобы не путаться)
const CACHE_USERS_KEY = "people_users_cache_v1";
const UI_STATE_KEY = "people_ui_state_v1";

function EmptyStateBlock() {
  return (
    <View style={styles.center}>
      <Image source={require("../assets/loupe.png")} style={styles.emptyIcon} />
      <Text style={styles.emptyTitle}>Мы никого не нашли</Text>
      <Text style={styles.hint}>Попробуй скорректировать запрос</Text>
    </View>
  );
}

// простой баннер сети (как в ТЗ: “ошибка” / “загрузка”)
function NetworkBanner({ mode }: { mode: "offline" | "syncing" | null }) {
  if (!mode) return null;

  const text =
    mode === "offline"
      ? "Нет интернета. Показываю сохранённые данные"
      : "Интернет вернулся. Обновляю список...";

  return (
    <View
      style={[
        styles.netBanner,
        mode === "offline" ? styles.netOff : styles.netOn,
      ]}
    >
      <View style={styles.netDot} />
      <Text style={styles.netText}>{text}</Text>
    </View>
  );
}

// простой скелетон для первого входа (экран 1.0.0)
function SkeletonRow() {
  return (
    <View style={styles.skelRow}>
      <View style={styles.skelAvatar} />
      <View style={{ flex: 1 }}>
        <View style={styles.skelLine1} />
        <View style={styles.skelLine2} />
      </View>
    </View>
  );
}

export default function PeopleScreen() {
  const router = useRouter();

  //  состояния загрузки
  const [loading, setLoading] = useState(true); // только первая загрузка (экран 1.0.0)
  const [refreshing, setRefreshing] = useState(false); // pull-to-refresh
  const [criticalError, setCriticalError] = useState<string | null>(null);

  //  сеть
  const [isOnline, setIsOnline] = useState(true);
  const [netBanner, setNetBanner] = useState<"offline" | "syncing" | null>(
    null,
  );
  const wasOfflineRef = useRef(false);

  const [users, setUsers] = useState<ApiUser[]>([]);

  //  UI состояние
  const [department, setDepartment] = useState<DepartmentKey>("all");
  const [sortMode, setSortMode] = useState<SortMode>("alphabet");
  const [query, setQuery] = useState("");
  const [sortOpen, setSortOpen] = useState(false);

  // поиск только после окончания печати
  const debouncedQuery = useDebouncedValue(query, 350);

  // 1) восстанавливаем сохранённый UI (вкладка/поиск/сортировка)
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(UI_STATE_KEY);
        if (!raw) return;

        const saved = JSON.parse(raw) as {
          department?: DepartmentKey;
          sortMode?: SortMode;
          query?: string;
        };

        if (saved.department) setDepartment(saved.department);
        if (saved.sortMode) setSortMode(saved.sortMode);
        if (typeof saved.query === "string") setQuery(saved.query);
      } catch {
        // ну ок, просто не восстановим
      }
    })();
  }, []);

  // 2) сохраняем UI при изменениях (чтобы “назад” всё было как было)
  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem(
          UI_STATE_KEY,
          JSON.stringify({ department, sortMode, query }),
        );
      } catch {
        // если не сохранилось — не критично
      }
    })();
  }, [department, sortMode, query]);

  // 3) слушаем сеть в real-time
  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      const online = Boolean(
        state.isConnected && state.isInternetReachable !== false,
      );

      setIsOnline(online);

      if (!online) {
        wasOfflineRef.current = true;
        setNetBanner("offline");
        return;
      }

      // если интернет вернулся после офлайна — показываем “загрузка” и обновляем
      if (online && wasOfflineRef.current) {
        wasOfflineRef.current = false;
        setNetBanner("syncing");

        // обновим список на активной вкладке (у нас загрузка all + фильтр на клиенте)
        loadAll("refresh").finally(() => {
          setNetBanner(null);
        });
      } else {
        // просто онлайн, баннер убираем
        setNetBanner(null);
      }
    });

    return () => unsub();
  }, []);

  // 4) если сети нет — пытаемся взять кэш
  const loadCache = async () => {
    try {
      const raw = await AsyncStorage.getItem(CACHE_USERS_KEY);
      if (!raw) return false;
      const cached = JSON.parse(raw) as ApiUser[];
      if (Array.isArray(cached) && cached.length > 0) {
        setUsers(cached);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // 5) главная загрузка данных (и при входе, и при pull-to-refresh)
  const loadAll = async (mode: "initial" | "refresh" = "initial") => {
    try {
      if (mode === "initial") setLoading(true);
      if (mode === "refresh") setRefreshing(true);

      setCriticalError(null);

      // если офлайн — не трогаем сервер, просто показываем то, что есть
      if (!isOnline) {
        setNetBanner("offline");

        // если данных ещё нет — пробуем кэш
        if (users.length === 0) {
          await loadCache();
        }

        return;
      }

      const list = await fetchUsers({ example: "all" });
      setUsers(list);

      // сохраняем в кэш, чтобы потом можно было жить offline
      try {
        await AsyncStorage.setItem(CACHE_USERS_KEY, JSON.stringify(list));
      } catch {
        // не сохранилось — не страшно
      }
    } catch (e: any) {
      // по ТЗ: если при старте ошибка/нет сети/API 500 → критическая ошибка
      setCriticalError(e?.message ?? "Ошибка загрузки");
    } finally {
      if (mode === "initial") setLoading(false);
      if (mode === "refresh") setRefreshing(false);
    }
  };

  // первая загрузка при входе
  useEffect(() => {
    loadAll("initial");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // фильтр департамента (клиентская фильтрация)
  const filteredByDepartment = useMemo(() => {
    if (department === "all") return users;
    return users.filter((u) => u.department === department);
  }, [users, department]);

  // поиск (после debounce)
  const filteredBySearch = useMemo(() => {
    return filterBySearch(filteredByDepartment, debouncedQuery);
  }, [filteredByDepartment, debouncedQuery]);

  // сортировка + список
  const listData = useMemo(() => {
    if (sortMode === "alphabet") {
      return {
        mode: "alphabet" as const,
        data: sortUsers(filteredBySearch, "alphabet"),
      };
    }
    return {
      mode: "birthday" as const,
      data: buildBirthdayList(filteredBySearch),
    };
  }, [filteredBySearch, sortMode]);

  // критическая ошибка (только если реально падали при загрузке)
  if (!loading && criticalError) {
    return <CriticalError onRetry={() => loadAll("initial")} />;
  }

  // экран 1.0.0: сначала показываем Top App Bar + skeleton списка
  if (loading) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <PeopleHeader
          query={query}
          onQueryChange={setQuery}
          department={department}
          onDepartmentChange={setDepartment}
          onOpenSort={() => setSortOpen(true)}
          sortMode={sortMode}
        />

        <NetworkBanner mode={netBanner} />

        <View style={styles.list}>
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonRow key={`sk-${i}`} />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  // pull-to-refresh (фиолетовый как ты хотел)
  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={() => loadAll("refresh")}
      tintColor={PURPLE} // iOS
      colors={[PURPLE]} // Android
      progressBackgroundColor="#FFFFFF" // Android фон кружка
    />
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <PeopleHeader
        query={query}
        onQueryChange={setQuery}
        department={department}
        onDepartmentChange={setDepartment}
        onOpenSort={() => {
          // студент-фикс: чтобы модалка не дралась с клавой
          Keyboard.dismiss();
          setSortOpen(true);
        }}
        sortMode={sortMode}
      />

      <NetworkBanner mode={netBanner} />

      <SortSheet
        visible={sortOpen}
        value={sortMode}
        onClose={() => setSortOpen(false)}
        onChange={(v) => setSortMode(v)}
      />

      {listData.mode === "alphabet" ? (
        listData.data.length === 0 ? (
          <EmptyStateBlock />
        ) : (
          <FlatList
            data={listData.data}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            refreshControl={refreshControl}
            renderItem={({ item }) => (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/user/[id]",
                    params: { id: item.id },
                  })
                }
              >
                <EmployeeRow item={item} />
              </Pressable>
            )}
            initialNumToRender={12}
            windowSize={5}
            maxToRenderPerBatch={12}
            updateCellsBatchingPeriod={50}
          />
        )
      ) : listData.data.length === 0 ? (
        <EmptyStateBlock />
      ) : (
        <FlatList
          data={listData.data}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.list}
          refreshControl={refreshControl}
          renderItem={({ item }) => {
            if (item.type === "year") {
              return (
                <View style={styles.yearRow}>
                  <View style={styles.yearLine} />
                  <Text style={styles.year}>{item.year}</Text>
                  <View style={styles.yearLine} />
                </View>
              );
            }

            return (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/user/[id]",
                    params: { id: item.user.id },
                  })
                }
              >
                <EmployeeRow item={item.user} showBirthday />
              </Pressable>
            );
          }}
          initialNumToRender={12}
          windowSize={5}
          maxToRenderPerBatch={12}
          updateCellsBatchingPeriod={50}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },

  list: { paddingHorizontal: 16, paddingBottom: 24 },

  // баннер сети
  netBanner: {
    marginTop: 8,
    marginHorizontal: 16,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  netOff: { backgroundColor: "#FFF2F2" },
  netOn: { backgroundColor: "#F2F2FF" },
  netDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PURPLE,
  },
  netText: { color: "#111", fontSize: 13, fontWeight: "600" },

  center: {
    flex: 1,
    alignItems: "center",

    padding: 24,
  },

  emptyIcon: {
    width: 56,
    height: 56,
    resizeMode: "contain",
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 22, fontWeight: "600", color: "#111" },
  hint: {
    marginTop: 10,
    color: "#97979B",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 16,
  },

  // год + короткие линии
  yearRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 12,
  },
  yearLine: {
    width: 110,
    height: 1,
    backgroundColor: "#E5E5EA",
  },
  year: {
    marginHorizontal: 16,
    fontSize: 15,
    fontWeight: "500",
    color: "#C3C3C6",
  },

  // скелетон
  skelRow: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  skelAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F2F2F7",
  },
  skelLine1: {
    height: 12,
    borderRadius: 6,
    backgroundColor: "#F2F2F7",
    width: "70%",
    marginBottom: 8,
  },
  skelLine2: {
    height: 10,
    borderRadius: 6,
    backgroundColor: "#F2F2F7",
    width: "45%",
  },
});
