import type { DepartmentKey } from "../api/users";

export const DEPARTMENTS: { key: DepartmentKey; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "android", label: "Android" },
  { key: "ios", label: "iOS" },
  { key: "design", label: "Дизайн" },
  { key: "management", label: "Менеджмент" },
  { key: "qa", label: "QA" },
  { key: "back_office", label: "Бэк-офис" },
  { key: "frontend", label: "Frontend" },
  { key: "hr", label: "HR" },
  { key: "pr", label: "PR" },
  { key: "backend", label: "Backend" },
  { key: "support", label: "Техподдержка" },
  { key: "analytics", label: "Аналитика" },
];

export function getDepartmentLabel(dep: Exclude<DepartmentKey, "all">) {
  return DEPARTMENTS.find((d) => d.key === dep)?.label ?? dep;
}
