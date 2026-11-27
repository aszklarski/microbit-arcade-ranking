// Pobieranie danych z REST API Supabase zwykłym fetch() (jak "JS FETCH()" z tablicy).
import { parseCount } from './format.js';

const API_URL = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '');
const API_KEY = import.meta.env.VITE_SUPABASE_KEY;

export const REFRESH_MS = 5000;

async function get(path, { count = false } = {}) {
  if (!API_URL || !API_KEY) {
    throw new Error('Brak konfiguracji API: ustaw VITE_SUPABASE_URL i VITE_SUPABASE_KEY w pliku web/.env.');
  }
  const headers = { apikey: API_KEY };
  if (!API_KEY.startsWith('sb_')) headers.Authorization = `Bearer ${API_KEY}`;  // stary klucz anon (JWT)
  if (count) headers.Prefer = 'count=exact';

  let res;
  try {
    res = await fetch(`${API_URL}/rest/v1/${path}`, { headers });
  } catch {
    throw new Error('serwer nie odpowiada');
  }
  if (!res.ok) throw new Error(`API odpowiedziało kodem ${res.status}`);
  return count ? parseCount(res.headers.get('content-range')) : res.json();
}

// Wszystko, czego potrzebuje strona, w czterech równoległych zapytaniach.
export async function fetchDashboard() {
  const [ranking, recent, games, players] = await Promise.all([
    get('ranking?select=rank,pid,nick,score,ts&order=rank&limit=10'),
    get('scores?select=id,pid,score,ts,players(nick)&order=ts.desc&limit=5'),
    get('scores?select=id&limit=1', { count: true }),
    get('players?select=pid&limit=1', { count: true }),
  ]);
  return {
    ranking,
    recent: recent.map(({ players: player, ...score }) => ({ ...score, nick: player?.nick ?? null })),
    games,
    players,
  };
}
