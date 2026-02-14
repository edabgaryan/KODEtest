import type { ApiUser } from "../api/users";

export function filterBySearch(list: ApiUser[], query: string) {
  const q = query.trim().toLowerCase();

  // По ТЗ: поиск работает, когда введено минимум 2 символа
  if (q.length < 2) return list;

  return list.filter((u) => {
    const first = u.firstName?.toLowerCase() ?? "";
    const last = u.lastName?.toLowerCase() ?? "";
    const tag = u.userTag?.toLowerCase() ?? "";

    return first.includes(q) || last.includes(q) || tag.includes(q);
  });
}
