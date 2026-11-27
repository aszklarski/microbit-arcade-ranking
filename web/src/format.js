// Formatowanie danych z API na tekst dla strony rankingu.

const pad = (n) => String(n).padStart(2, '0');

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// Gracz bez nicku to numer seryjny micro:bita (PID).
export function playerName({ nick, pid }) {
  return nick && nick.trim() ? nick : `micro:bit #${pid}`;
}

// "dziś, 18:40", "wczoraj, 23:59", "13.11, 18:07" albo "03.01.2025, 08:00".
export function formatWhen(ts, now = new Date()) {
  const d = new Date(ts);
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (sameDay(d, now)) return `dziś, ${time}`;
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (sameDay(d, yesterday)) return `wczoraj, ${time}`;
  const date = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
  return d.getFullYear() === now.getFullYear() ? `${date}, ${time}` : `${date}.${d.getFullYear()}, ${time}`;
}

// "przed chwilą", "2 min temu", "3 godz. temu", a po dobie zwykła data.
export function formatAgo(ts, now = new Date()) {
  const seconds = Math.floor((now - new Date(ts)) / 1000);
  if (seconds < 60) return 'przed chwilą';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min temu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} godz. temu`;
  return formatWhen(ts, now);
}

// Łączna liczba wierszy z nagłówka Content-Range, np. "0-0/48" -> 48.
export function parseCount(contentRange) {
  const total = Number(contentRange?.split('/')[1]);
  return Number.isFinite(total) ? total : 0;
}

// Klucze, których nie było w poprzednim pobraniu (do podświetlenia nowych wyników).
export function newKeys(previous, current) {
  if (!previous) return new Set();
  return new Set(current.filter((key) => !previous.has(key)));
}
