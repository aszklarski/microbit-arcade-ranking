import { REFRESH_MS } from './api.js';
import { formatAgo, formatWhen, playerName } from './format.js';
import { rankingKey, useDashboard } from './useDashboard.js';

const REPO_URL = 'https://github.com/aszklarski/microbit-arcade-ranking';

// Logo: wąż na matrycy 5x5 jak na wyświetlaczu micro:bita.
const LOGO = [
  0, 1, 1, 1, 0,
  0, 1, 0, 0, 0,
  0, 1, 1, 1, 0,
  0, 0, 0, 1, 0,
  1, 1, 1, 1, 0,
];

function Logo() {
  return (
    <span className="logo" aria-hidden="true">
      {LOGO.map((on, i) => <i key={i} className={on ? 'on' : undefined} />)}
    </span>
  );
}

function Stat({ value, label }) {
  return (
    <div className="stat">
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

function Stats({ data, now }) {
  const best = data.ranking[0];
  const last = data.recent[0];
  return (
    <section className="stats" aria-label="Statystyki">
      <Stat value={data.games} label="rozegranych gier" />
      <Stat value={data.players} label="graczy" />
      <Stat value={best ? best.score : '–'} label={best ? `rekord · ${playerName(best)}` : 'rekord'} />
      <Stat
        value={last ? last.score : '–'}
        label={last ? `ostatnia gra · ${playerName(last)}, ${formatAgo(last.ts, now)}` : 'ostatnia gra'}
      />
    </section>
  );
}

function TopTen({ ranking, fresh, now }) {
  return (
    <section className="box">
      <h2>Top 10</h2>
      {ranking.length === 0 ? (
        <p className="empty">Jeszcze nikt nie zagrał. Zagraj na micro:bicie, a Twój wynik pojawi się tutaj.</p>
      ) : (
        <table>
          <thead>
            <tr><th>#</th><th>Gracz</th><th>Kiedy</th><th className="num">Wynik</th></tr>
          </thead>
          <tbody>
            {ranking.map((row) => (
              <tr key={row.pid} className={fresh.has(rankingKey(row)) ? 'fresh' : undefined}>
                <td><span className={`place place-${row.rank}`}>{row.rank}</span></td>
                <td className={row.nick ? undefined : 'serial'}>{playerName(row)}</td>
                <td className="when">{formatWhen(row.ts, now)}</td>
                <td className="num score">{row.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function RecentGames({ recent, fresh, now }) {
  return (
    <section className="box recent">
      <h2>Ostatnie gry</h2>
      {recent.length === 0 ? (
        <p className="empty">Brak gier.</p>
      ) : (
        <ul>
          {recent.map((row) => (
            <li key={row.id} className={fresh.has(row.id) ? 'fresh' : undefined}>
              <span>
                {playerName(row)}
                <small>{formatAgo(row.ts, now)}</small>
              </span>
              <b>{row.score}</b>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function LiveStatus({ error, updatedAt }) {
  const time = updatedAt?.toLocaleTimeString('pl-PL');
  return (
    <p className={`live ${error ? 'offline' : ''}`} role="status">
      <span className="dot" aria-hidden="true" />
      {error ? 'Brak połączenia' : 'Na żywo'} · odświeżanie co {REFRESH_MS / 1000} s
      {time && ` · ${time}`}
    </p>
  );
}

export default function App() {
  const { data, error, updatedAt, fresh } = useDashboard();
  const now = updatedAt ?? new Date();

  return (
    <div className="page">
      <header>
        <h1><Logo />Ranking Snake na micro:bit</h1>
        <LiveStatus error={error} updatedAt={updatedAt} />
      </header>

      {error && (
        <p className="error" role="alert">
          Nie udało się odświeżyć rankingu: {error}.{' '}
          {data ? 'Pokazuję ostatnie pobrane dane. ' : ''}Kolejna próba za {REFRESH_MS / 1000} s.
        </p>
      )}

      {data ? (
        <>
          <Stats data={data} now={now} />
          <div className="cols">
            <TopTen ranking={data.ranking} fresh={fresh.ranking} now={now} />
            <RecentGames recent={data.recent} fresh={fresh.recent} now={now} />
          </div>
        </>
      ) : (
        !error && <p className="loading">Ładuję ranking…</p>
      )}

      <footer>
        Dane z API Supabase · <a href={REPO_URL}>kod na GitHubie</a>
      </footer>
    </div>
  );
}
