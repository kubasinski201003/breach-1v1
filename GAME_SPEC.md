# SPEC_GRA: Taktyczny Shooter 1v1 Top-Down (Mobile CQB)
**Wersja:** 1.0 (Dokument Architektury i Game Designu)  
**Stan:** Zatwierdzony do implementacji po fazie badań UX

---

## 1. Koncepcja Gry i Tożsamość
* **Gatunek:** Taktyczny, kompetetywny shooter 1v1 w rzucie z góry (Top-Down 2D / 2.5D CQB).
* **Format:** Krótkie, intensywne rundy (1–2 minuty) w zamkniętych przestrzeniach (biura, magazyny, banki) w formule **Atakujący vs Obrońca**.
* **Kluczowy filar:** Czyszczenie kątów (corner clearing), mechanika wychylania (leaning), nasłuchiwanie kroków, strategiczne gadżety (C4/flash) i natychmiastowy Time-to-Kill (TTK).

---

## 2. Architektura Sterowania (Mobile Dual-Stick)

### 2.1. Lewa dłoń (Poruszanie i Wychylenie)
* **Wirtualny Joystick Ruchu (Lewy dolny róg):**
  * Klasyczny pływający joystick analogowy 360°.
  * Odpowiada **wyłącznie za wektor przemieszczenia nóg** gracza w przestrzeni.
  * Umożliwia swobodny **Strafe, Jiggle-peeking oraz Backpedaling** (bieg tyłem z lufą wycelowaną w przód).
* **Przyciski Wychylenia (LEAN L / LEAN R):**
  * Umieszczone w łuku bezpośrednio nad joystickiem ruchu.
  * **Biomechanika wychylenia:** Stopy i miednica pozostają nieruchome za betonową osłoną (100% bezpieczne), natomiast górna połowa ciała (korpus, hełm, ramiona i lufa z laserem) przechyla się w pasie o $15^\circ - 20^\circ$ w stronę framugi drzwi.
  * Odsłania zaledwie ~20% hitboxa gracza, dając pełny kąt widzenia na korytarz.

### 2.2. Prawa dłoń (Smart Dual-Zone Joystick Celowania i Ognia)
* **Konstrukcja:** Jeden, zunifikowany joystick dwustrefowy.
  * **Strefa wewnętrzna (Szara – $0 \le r < R_{fire}$):** Swobodne, precyzyjne celowanie $360^\circ$ i obracanie lufy. Broń NIE strzela.
  * **Strefa zewnętrzna (Czerwona – $r \ge R_{fire}$):** Aktywacja natychmiastowego ognia.
* **Mechanika "Redirect / Spray-Tracking":**
  * Kciuk nie traci kontaktu ze sterowaniem podczas strzału.
  * Gracz przesuwa kciuk po obwodzie czerwonego pierścienia, płynnie przekierowując strumień pocisków za uciekającym przeciwnikiem.
* **Algorytm Velocity Gating (Ochrona przed przypadkowym strzałem przy obrocie 180°):**
  * Silnik mierzy prędkość kątową $\omega$. Jeśli kciuk wpada na czerwone pole z prędkością zamachu (Flick), strzał jest blokowany dopóki celownik nie wyhamuje na celu.
* **Broń snajperska i rewolwery (Release-to-Fire):**
  * Naciągnięcie celownika na czerwoną strefę napina zamek/laser. Puszczenie palca z ekranu = natychmiastowy, chirurgiczny strzał bez drżenia ręki.

---

## 3. Układ Ekranu i Diegetic HUD (19.5:9)

1. **Górny Pasek Informacyjny:**
   * **Lewy górny róg:** Całkowicie czysty (tylko mały numer rundy `RUNDA 2/5` i `PING`).
   * **Środek u góry:** Symetryczny, turniejowy panel meczu:
     * Odznaka roli (`[ATAKUJĄCY]` / `[OBROŃCA]`).
     * Wynik meczu: **`1 - 2`**.
     * Zegar rundy: **`01:24`**.
   * **Prawy górny róg:** Przycisk `OPCJE` (Ustawienia).
2. **Diegetic Floating HP Bar (Przyklejony do operatora):**
   * Pasek zdrowia i pancerza został przeniesiony z rogu ekranu i umieszczony jako **subtelny, taktyczny łuk segmentowy tuż przy prawym boku operatora** (`HP: 80/100`).
   * Gracz widzi stan swojego życia kątem oka bez odrywania wzroku od celownika i przeciwnika.
3. **Prawa strona (Akcje taktyczne):**
   * Karty broni: `M4A1 CQB (30/90)` + pistolet zapasowy.
   * Przycisk przeładowania `RELOAD [R]`.
   * Przycisk gadżetu: `C4 / Ładunek wyważający`.

---

## 4. Architektura Kamery: 80° Tilted Tactical CQB & Dynamic Look-Ahead Offset

> [!WARNING]
> **NIEAKTUALNE od 13.12.2026:** Gra przeszła na czysty rzut ortograficzny **`90°` Top-Down 2D** (Unity 6 URP 2D, `C:\Users\kubas\My project (1)`), kanon w `ART_STYLE_2D.md` i `AGENTS.md`. Punkty o kącie `80°`, wertykalności okien/drzwi i *Wall-Slicing* są historyczne. Nadal obowiązują: **Dynamic Look-Ahead Offset**, **Soft-Clamping** i **Lean Camera Shift**.
* **Kąt kamery (80° Pitch Down — Tactical Sweet Spot):**
  * Zoptymalizowano kąt widoku do $80^\circ$ (kompromis pomiędzy perspektywą $70^\circ$, a płaskim $90^\circ$).
  * **Korzyści dla czytelności postaci:** Rzut skupia się na hełmie balistycznym FAST, ładownicach na piersi oraz lufie karabinu z laserem, eliminując zniekształcenia pionowych szwów nóg i bioder.
  * **Wertykalność i widoczność elementów otoczenia:**
    * **Okna:** Zachowana widoczna rama okienna, refleks szyby oraz solidny parapet stanowiący twardą osłonę (cover).
    * **Drzwi:** Zachowane pionowe skrzydło drzwiowe, klamka oraz szczelina uchylenia (peek angle) do wrzucania ładunków C4.
* **Zasada Zero Occlusion (Dynamic Wall-Slicing / Cutaway):**
  * Wszystkie ściany znajdujące się bliżej dolnej krawędzi ekranu („ściany południowe”) są **automatycznie ucinane do wysokości cokołu (~30 cm)** lub renderowane w półprzezroczystym obrysie blueprint.
  * Gracz nigdy nie ginie od wroga zasłoniętego przez geometrię muru.
* **Dynamic Look-Ahead Offset:**
  * Kamera nie wisi sztywno na środku gracza – środek kadru przesuwa się płynnie o 25–35% w kierunku, w którym skierowana jest lufa gracza.
  * Gracz widzi 15 metrów korytarza przed sobą, zamiast marnować połowę ekranu na ścianę za plecami.
* **Soft-Clamping:** W małych pomieszczeniach kamera miękko blokuje się na obrysie pokoju, by nie pokazywać pustki poza mapą.
* **Lean Camera Shift:** Przy wychyleniu (`LEAN`) kamera dodatkowo zyskuje lekki offset za róg framugi.

---

## 5. System Widoczności: Tactical Blueprint (Koniec z czernią Echo Bullet)
* **Zasada fundamentu:** *"Gracz zawsze widzi architekturę budynku, ale nie widzi wroga ukrytego w cieniu"*.
* **Warstwa 1 – Stożek FOV (Pole bezpośredniego widzenia ~120°):**
  * Pełne dynamiczne oświetlenie snopem latarki/wzroku.
  * Renderują się wrogowie, ich broń, lasery i pułapki.
* **Warstwa 2 – Tactical Blueprint (Strefa cienia za ścianami i za plecami):**
  * Ściany, podłoga, biurka i osłony są **ZAWSZE WIDOCZNE** w ciemnogranatowym, czytelnym obrysie planu architektonicznego.
  * W strefie tej **ŻADEN WRÓG SIĘ NIE RENDERUJE** – przeciwnik jest niewidoczny, dopóki gracz nie skieruje tam wzroku.
* **Warstwa 3 – Wizualizacja Akustyczna (Wskaźnik dźwięku):**
  * Bieg wroga w ciemności generuje na najbliższej ścianie rozchodzące się pierścienie dźwiękowe (odgłos kroków), informując o zagrożeniu bez używania radaru.

---

## 6. Celowanie i Balistyka
* **Taktyczny Laser:** Z lufy emitowana jest subtelna czerwona wiązka zakończona punktem trafienia na przeszkodzie.
* **Dynamiczny Reticle:** Rozrzut (bloom) zawęża się w bezruchu i przy wychyleniu (lean), a rozszerza podczas sprintu.
