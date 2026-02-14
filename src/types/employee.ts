export type DepartmentKey =
  | "all"
  | "android"
  | "ios"
  | "design"
  | "management"
  | "qa"
  | "back_office"
  | "frontend"
  | "hr"
  | "pr"
  | "backend"
  | "support"
  | "analytics";

export type Employee = {
  id: string;
  firstName: string;
  lastName: string;
  userTag: string; // никнейм
  department: Exclude<DepartmentKey, "all">;
  birthday: string; // ISO: "1994-02-18"
  avatarUrl?: string;
};
