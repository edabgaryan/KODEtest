// список всех возможных департаментов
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

// тип пользователя, который приходит с API
export type ApiUser = {
  id: string;
  avatarUrl: string;
  firstName: string;
  lastName: string;
  userTag: string;
  department: Exclude<DepartmentKey, "all">;
  position: string;
  birthday: string;
  phone: string;
};

// ответ от API
type ApiResponse = {
  items: ApiUser[];
};

// базовый адрес API
const BASE_URL =
  "https://stoplight.io/mocks/kode-frontend-team/koder-stoplight/86566464";

type FetchUsersParams = {
  example?: DepartmentKey; // какой департамент грузим
  dynamic?: boolean; // случайные данные
  code?: number; // чтобы протестировать ошибку (например 500)
};

// основная функция загрузки пользователей
export async function fetchUsers(
  params: FetchUsersParams = {},
): Promise<ApiUser[]> {
  // если ничего не передали — грузим всех
  const example = params.example ?? "all";

  const url = new URL(`${BASE_URL}/users`);
  url.searchParams.set("__example", example);

  if (params.dynamic) {
    url.searchParams.set("__dynamic", "true");
  }

  if (params.code) {
    url.searchParams.set("__code", String(params.code));
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  // если сервер вернул ошибку
  if (!response.ok) {
    throw new Error(`Ошибка API: ${response.status}`);
  }

  const data = (await response.json()) as ApiResponse;

  // если items вдруг нет — возвращаем пустой массив
  return data.items || [];
}
