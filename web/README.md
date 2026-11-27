# Strona z rankingiem

Strona WWW z rankingiem gry Snake na micro:bit: https://aszklarski.github.io/microbit-arcade-ranking/

Co 5 sekund pobiera dane z [API w Supabase](../supabase/README.md) zwykłym `fetch()` i pokazuje:

- liczbę rozegranych gier, liczbę graczy, rekord i ostatnią grę,
- Top 10 (najlepszy wynik każdego gracza),
- pięć ostatnich gier; nowy wynik podświetla się na zielono przez 15 sekund.

Gdy API nie odpowiada, strona zostawia ostatnie pobrane dane i pokazuje komunikat o błędzie.

## Technologie

React 18 + Vite 5, testy w Vitest. Bez dodatkowych bibliotek do API.

| Plik | Co robi |
|---|---|
| `src/api.js` | zapytania do REST API Supabase |
| `src/useDashboard.js` | odświeżanie co 5 s i podświetlanie nowych wyników |
| `src/format.js` | nazwy graczy, daty, liczniki (z testami w `format.test.js`) |
| `src/App.jsx` | widok strony |
| `.env` | adres API i klucz publiczny |

## Uruchomienie lokalnie

```bash
cd web
npm install
npm run dev     # http://localhost:5173
npm test        # testy
npm run build   # paczka produkcyjna w web/dist
```

Plik `.env` zawiera adres projektu Supabase i klucz publiczny (`sb_publishable_…`).
Klucz publiczny może być jawny, bo pozwala tylko czytać ranking i zapisywać wynik przez `add_score`.

## Publikacja

Każdy push na `main`, który zmienia `web/`, uruchamia GitHub Actions
([.github/workflows/pages.yml](../.github/workflows/pages.yml)): testy, budowanie i publikację na GitHub Pages.
