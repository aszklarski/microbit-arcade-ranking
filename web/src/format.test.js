import { describe, expect, it } from 'vitest';
import { formatAgo, formatWhen, newKeys, parseCount, playerName } from './format.js';

const now = new Date(2026, 10, 27, 18, 42, 10);

describe('playerName', () => {
  it('pokazuje nick, jeśli gracz go ma', () => {
    expect(playerName({ nick: 'Ala', pid: 42 })).toBe('Ala');
  });

  it('bez nicku pokazuje numer seryjny micro:bita', () => {
    expect(playerName({ nick: null, pid: -1234567890 })).toBe('micro:bit #-1234567890');
    expect(playerName({ nick: '  ', pid: 7 })).toBe('micro:bit #7');
  });
});

describe('formatWhen', () => {
  it('dzisiejszy wynik: "dziś" i godzina', () => {
    expect(formatWhen(new Date(2026, 10, 27, 9, 5), now)).toBe('dziś, 09:05');
  });

  it('wczorajszy wynik: "wczoraj" i godzina', () => {
    expect(formatWhen(new Date(2026, 10, 26, 23, 59), now)).toBe('wczoraj, 23:59');
  });

  it('starszy wynik z tego roku: dzień i miesiąc', () => {
    expect(formatWhen(new Date(2026, 10, 13, 18, 7), now)).toBe('13.11, 18:07');
  });

  it('wynik z innego roku: pełna data', () => {
    expect(formatWhen(new Date(2025, 0, 3, 8, 0), now)).toBe('03.01.2025, 08:00');
  });

  it('przyjmuje datę jako tekst z API', () => {
    const ts = new Date(2026, 10, 27, 18, 40).toISOString();
    expect(formatWhen(ts, now)).toBe('dziś, 18:40');
  });
});

describe('formatAgo', () => {
  it('mniej niż minuta: "przed chwilą"', () => {
    expect(formatAgo(new Date(2026, 10, 27, 18, 41, 30), now)).toBe('przed chwilą');
  });

  it('minuty i godziny temu', () => {
    expect(formatAgo(new Date(2026, 10, 27, 18, 40, 0), now)).toBe('2 min temu');
    expect(formatAgo(new Date(2026, 10, 27, 15, 30, 0), now)).toBe('3 godz. temu');
  });

  it('ponad dobę temu: zwykła data', () => {
    expect(formatAgo(new Date(2026, 10, 13, 18, 7), now)).toBe('13.11, 18:07');
  });
});

describe('parseCount', () => {
  it('czyta łączną liczbę wierszy z nagłówka Content-Range', () => {
    expect(parseCount('0-0/48')).toBe(48);
    expect(parseCount('*/0')).toBe(0);
  });

  it('brak albo zły nagłówek daje 0', () => {
    expect(parseCount(null)).toBe(0);
    expect(parseCount('0-0/*')).toBe(0);
  });
});

describe('newKeys', () => {
  it('przy pierwszym pobraniu niczego nie podświetla', () => {
    expect(newKeys(null, ['a', 'b'])).toEqual(new Set());
  });

  it('zwraca klucze, których wcześniej nie było', () => {
    expect(newKeys(new Set(['a', 'b']), ['c', 'a'])).toEqual(new Set(['c']));
  });
});
