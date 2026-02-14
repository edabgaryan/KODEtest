import type { ApiUser } from "../api/users";
import { nextBirthdayTimestamp } from "./date";

export type SortMode = "alphabet" | "birthday";

export function sortUsers(list: ApiUser[], mode: SortMode) {
  if (mode === "alphabet") {
    return [...list].sort((a, b) => {
      const an = `${a.firstName} ${a.lastName}`.toLowerCase();
      const bn = `${b.firstName} ${b.lastName}`.toLowerCase();
      return an.localeCompare(bn, "ru");
    });
  }

  // birthday: ближайшие дни рождения сверху (включая переход на следующий год)
  return [...list].sort((a, b) => {
    const aa = nextBirthdayTimestamp(a.birthday);
    const bb = nextBirthdayTimestamp(b.birthday);
    return aa.timestamp - bb.timestamp;
  });
}

export type BirthdayListItem =
  | { type: "year"; year: number; key: string }
  | { type: "user"; user: ApiUser; key: string; year: number };

/**
 * Строит список для FlatList, где в режиме "по дню рождения"
 * показываем разделитель года, когда начинаются ДР уже в следующем году.
 */
export function buildBirthdayList(list: ApiUser[]) {
  const sorted = sortUsers(list, "birthday");
  const items: BirthdayListItem[] = [];

  let lastYear: number | null = null;

  for (const u of sorted) {
    const nb = nextBirthdayTimestamp(u.birthday);

    // Разделитель года добавляем при первом переходе на новый year внутри отсортированного списка
    if (lastYear !== null && nb.year !== lastYear) {
      items.push({
        type: "year",
        year: nb.year,
        key: `year-${nb.year}`,
      });
    }

    items.push({
      type: "user",
      user: u,
      year: nb.year,
      key: `user-${u.id}`,
    });

    lastYear = nb.year;
  }

  return items;
}
