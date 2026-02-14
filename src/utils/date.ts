// === Парсинг ISO даты "YYYY-MM-DD" ===
export function parseBirthday(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);

  return {
    year,
    month,
    day,
  };
}
export function formatAgeRu(birthdayISO: string) {
  const b = new Date(birthdayISO);
  const now = new Date();

  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;

  const mod10 = age % 10;
  const mod100 = age % 100;

  if (mod100 >= 11 && mod100 <= 14) return `${age} лет`;
  if (mod10 === 1) return `${age} год`;
  if (mod10 >= 2 && mod10 <= 4) return `${age} года`;
  return `${age} лет`;
}

//  Ближайший день рождения (для сортировки)
export function nextBirthdayTimestamp(iso: string, now = new Date()) {
  const { month, day } = parseBirthday(iso);

  const currentYear = now.getFullYear();

  const thisYearDate = new Date(currentYear, month - 1, day, 12, 0, 0);

  const today = new Date(currentYear, now.getMonth(), now.getDate(), 0, 0, 0);

  // если в этом году ещё не было — берём этот год
  if (thisYearDate.getTime() >= today.getTime()) {
    return {
      timestamp: thisYearDate.getTime(),
      year: currentYear,
    };
  }

  // иначе — следующий год
  const nextYearDate = new Date(currentYear + 1, month - 1, day, 12, 0, 0);

  return {
    timestamp: nextYearDate.getTime(),
    year: currentYear + 1,
  };
}

//  Короткий формат для списка birthday
// пример: "12 фев."
export function formatBirthdayShortRu(iso: string) {
  const { year, month, day } = parseBirthday(iso);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "short",
  });
}

//  Полный формат для экрана деталей
// пример: "12 февраля 1995"
export function formatBirthdayFullRu(iso: string) {
  const { year, month, day } = parseBirthday(iso);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
