// Snake na micro:bit (MakeCode, JavaScript) ze sterowaniem padem DFRobot micro:GamePad V4.0
// Joystick – kierunek węża (góra, dół, lewo, prawo).
// A – skręt w lewo, B – skręt w prawo (względem kierunku ruchu węża).
// A, B albo wciśnięcie joysticka (Z) zaczyna grę.
// Zjedz migający punkt, żeby urosnąć. Zderzenie z własnym ogonem kończy grę.
// Po grze wynik jest wysyłany przez port szeregowy (USB).

const ROZMIAR = 5
const SCIANY_ZABIJAJA = false   // true: uderzenie w krawędź też kończy grę
const START_KROK = 600          // ms na jeden ruch na początku gry
const MIN_KROK = 200            // ms na jeden ruch przy najwyższej prędkości
const PRZYSPIESZENIE = 25       // o tyle ms szybciej po każdym zjedzonym punkcie

// Pad: joystick X na P1, Y na P2 (środek ok. 512), wciśnięcie joysticka (Z) na P8,
// wibracja i dioda na P12. Wciśnięty przycisk daje 0.
const SRODEK_JOYSTICKA = 512
const MARTWA_STREFA = 200       // tak daleko trzeba wychylić joystick, żeby zadziałał

const STAN_START = 0
const STAN_GRA = 1
const STAN_KONIEC = 2

// kierunki: 0 = prawo, 1 = dół, 2 = lewo, 3 = góra
const DX = [1, 0, -1, 0]
const DY = [0, 1, 0, -1]

let stan = STAN_START
let waz: number[] = []      // pola zapisane jako y * 5 + x, głowa na początku tablicy
let kierunek = 0
let kolejka: number[] = []  // kierunki czekające na wykonanie (najwyżej 2)
let jedzenie = 0
let wynik = 0
let wygrana = false
let poprzedniJoystick = -1

function pole(x: number, y: number): number {
    return y * ROZMIAR + x
}

// Losuje jedzenie na wolnym polu. Zwraca false, gdy wąż zajął całą planszę.
function losujJedzenie(): boolean {
    const wolne: number[] = []
    for (let p = 0; p < ROZMIAR * ROZMIAR; p++) {
        if (waz.indexOf(p) < 0) wolne.push(p)
    }
    if (wolne.length == 0) return false
    jedzenie = wolne[randint(0, wolne.length - 1)]
    return true
}

function rysuj() {
    basic.clearScreen()
    for (let i = waz.length - 1; i >= 0; i--) {
        const p = waz[i]
        led.plotBrightness(p % ROZMIAR, Math.idiv(p, ROZMIAR), i == 0 ? 255 : 40)
    }
}

function nowaGra() {
    waz = [pole(2, 2), pole(1, 2)]
    kierunek = 0
    kolejka = []
    wynik = 0
    wygrana = false
    losujJedzenie()
    rysuj()
    stan = STAN_GRA
}

// Kierunek, w którym wąż pojedzie po wykonaniu całej kolejki.
function ostatniKierunek(): number {
    return kolejka.length > 0 ? kolejka[kolejka.length - 1] : kierunek
}

// Dodaje kierunek do kolejki. Ten sam kierunek i zawrócenie w miejscu są pomijane.
function zaplanuj(nowy: number) {
    const ostatni = ostatniKierunek()
    if (nowy == ostatni || nowy == (ostatni + 2) % 4) return
    if (kolejka.length < 2) kolejka.push(nowy)
}

// Jeden ruch węża. Zwraca false, gdy gra się skończyła.
function ruch(): boolean {
    if (kolejka.length > 0) {
        kierunek = kolejka.shift()
    }
    const glowa = waz[0]
    let x = glowa % ROZMIAR + DX[kierunek]
    let y = Math.idiv(glowa, ROZMIAR) + DY[kierunek]
    if (x < 0 || x >= ROZMIAR || y < 0 || y >= ROZMIAR) {
        if (SCIANY_ZABIJAJA) return false
        x = (x + ROZMIAR) % ROZMIAR
        y = (y + ROZMIAR) % ROZMIAR
    }
    const nowa = pole(x, y)
    const zjada = nowa == jedzenie
    if (!zjada) waz.pop()   // ogon się odsuwa, więc głowa może wejść na jego miejsce
    if (waz.indexOf(nowa) >= 0) return false
    waz.unshift(nowa)
    if (zjada) {
        wynik++
        wibruj(60)
        if (!losujJedzenie()) {
            wygrana = true
            return false
        }
    }
    return true
}

// Krótka wibracja pada w tle, żeby nie spowalniać gry.
function wibruj(ms: number) {
    control.inBackground(function () {
        pins.analogWritePin(AnalogPin.P12, 800)
        basic.pause(ms)
        pins.analogWritePin(AnalogPin.P12, 0)
    })
}

// Kierunek wychylenia joysticka albo -1, gdy joystick jest w środku.
// Wychylenie w górę daje na P2 więcej niż 512, w prawo na P1 więcej niż 512.
function kierunekJoysticka(): number {
    const wychylenieX = pins.analogReadPin(AnalogPin.P1) - SRODEK_JOYSTICKA
    const wychylenieY = pins.analogReadPin(AnalogPin.P2) - SRODEK_JOYSTICKA
    if (Math.abs(wychylenieX) < MARTWA_STREFA && Math.abs(wychylenieY) < MARTWA_STREFA) return -1
    if (Math.abs(wychylenieX) > Math.abs(wychylenieY)) return wychylenieX > 0 ? 0 : 2
    return wychylenieY > 0 ? 3 : 1
}

// Wysyła identyfikator gracza (numer seryjny micro:bita) i wynik jednym wierszem,
// np. "WYNIK;-1234567890;7". Odbiera go Arduino (bramka wyników).
function wyslijWynik() {
    serial.writeLine("WYNIK;" + control.deviceSerialNumber() + ";" + wynik)
}

function koniecGry() {
    stan = STAN_KONIEC
    wibruj(400)
    for (let i = 0; i < 3; i++) {
        basic.clearScreen()
        basic.pause(150)
        rysuj()
        basic.pause(150)
    }
    if (wygrana) {
        basic.showIcon(IconNames.Happy)
    } else {
        basic.showIcon(IconNames.Sad)
    }
    basic.pause(600)
    wyslijWynik()
    basic.showNumber(wynik)
    basic.pause(400)
    basic.showIcon(IconNames.Snake)
    stan = STAN_START
}

input.onButtonPressed(Button.A, function () {
    if (stan == STAN_GRA) {
        zaplanuj((ostatniKierunek() + 3) % 4)
    } else if (stan == STAN_START) {
        nowaGra()
    }
})

input.onButtonPressed(Button.B, function () {
    if (stan == STAN_GRA) {
        zaplanuj((ostatniKierunek() + 1) % 4)
    } else if (stan == STAN_START) {
        nowaGra()
    }
})

// Pętla gry: ruch węża co "krok" ms.
basic.forever(function () {
    if (stan != STAN_GRA) return
    // Czekamy na kolejny ruch i w tym czasie migamy jedzeniem.
    const krok = Math.max(MIN_KROK, START_KROK - wynik * PRZYSPIESZENIE)
    let swieci = true
    for (let t = 0; t < krok; t += 100) {
        led.plotBrightness(jedzenie % ROZMIAR, Math.idiv(jedzenie, ROZMIAR), swieci ? 255 : 0)
        swieci = !swieci
        basic.pause(100)
    }
    if (ruch()) {
        rysuj()
    } else {
        koniecGry()
    }
})

// Pad jest podłączony, jeśli joystick w spoczynku daje wartości w okolicach środka.
// Bez pada (np. w symulatorze) piny dają 0 i sterujemy tylko przyciskami A i B.
pins.setPull(DigitalPin.P8, PinPullMode.PullUp)
const jestPad = pins.analogReadPin(AnalogPin.P1) > 100 || pins.analogReadPin(AnalogPin.P2) > 100

// Pętla pada: odczyt joysticka co 20 ms. Wychylenie liczy się raz,
// kolejne dopiero po zmianie kierunku albo powrocie do środka.
basic.forever(function () {
    if (!jestPad) return
    const k = kierunekJoysticka()
    if (k >= 0 && k != poprzedniJoystick && stan == STAN_GRA) zaplanuj(k)
    poprzedniJoystick = k
    if (pins.digitalReadPin(DigitalPin.P8) == 0 && stan == STAN_START) nowaGra()
    basic.pause(20)
})

// Pad zajmuje piny P0 (brzęczyk) i P1 (joystick X), więc wynik idzie przez USB, a nie przez P0/P1.
led.setDisplayMode(DisplayMode.Greyscale)
basic.showIcon(IconNames.Snake)
