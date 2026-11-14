# SESSIONS LOG // 1v1 Tactical CQB Arena

## Sesja 1 (14.11.2026) - Architektura Sterowania, UX & Game Design Mockup

### 1. Zrealizowane zadania:
- **Analiza i optymalizacja Dual-Zone Joysticka:** 
  - Rozwiązano problem przypadkowych wystrzałów przy szybkim obrocie 180° za pomocą algorytmu **Velocity Gating** (blokada strzału przy dużej prędkości kątowej $\omega$).
  - Potwierdzono przewagę Twojego joysticka w manewrze **Redirect / Spray-tracking** (ślizganie się po obwodzie czerwonego pierścienia pozwala płynnie zamiatać lufą bez odrywania kciuka).
- **HUD & Ergonomia na telefonie (19.5:9):**
  - Przeniesiono pasek zdrowia z rogu ekranu i wdrożono **Diegetic Floating HP Bar** po prawej stronie operatora (`HP: 80/100`).
  - Umieszczono turniejowy wynik meczu (`1 - 2`), zegar (`01:24`) oraz odznaki ról (`ATAK` / `OBRONA`) idealnie na środku u góry ekranu.
  - Wyczyszczono lewy górny róg ekranu.
- **Wychylanie postaci (Lean L/R):**
  - Opracowano biomechanikę wychylenia: stopy i biodra pozostają w 100% zablokowane za betonową osłoną, a korpus, głowa w hełmie i lufa z laserem przechylają się w pasie o $15^\circ - 20^\circ$. Odsłania to jedynie ~20% hitboxa.
  - Przyciski `LEAN L` i `LEAN R` umieszczono w łuku nad lewym joystickiem ruchu.
- **Kamera Dynamic Look-Ahead Offset:**
  - Odrzucono sztywną kamerę nad graczem i kamerę nad pokojem na rzecz płynnego wyprzedzania wzroku (+25–35% w kierunku celowania) z miękkim clampowaniem w małych pokojach.
- **System Widoczności (Tactical Blueprint):**
  - Wyeliminowano całkowitą ciemność w stylu *Echo Bullet*. Architektura budynku, ściany i meble są zawsze widoczne w ciemnogranatowym obrysie blueprintu.
  - Wrogowie i pułapki w cieniu pozostają w 100% niewidoczni, dopóki gracz nie oświetli ich stożkiem latarki/FOV (~120°). Ruch wroga w cieniu generuje na ścianach wskaźniki akustyczne (fale dźwiękowe kroków).
- **Zapis i Dokumentacja:**
  - Utworzono dokument pełnej specyfikacji gry: `GAME_SPEC.md`.
  - Zbudowano grywalny, zunifikowany symulator: `game_mockup.html` (zapisany bezpośrednio w katalogu projektu).

### 2. Bieżący stan projektu:
- Kompletna architektura UX, sterowania i zasad renderowania została zatwierdzona i udokumentowana.
- Gotowy grywalny mockup do otwarcia w przeglądarce w dowolnym momencie.

### 3. Następne kroki:
- Po komendzie `\go` lub "programuj": wybór silnika / frameworka gry (np. PixiJS / Phaser / Godot / Unity) i atomowa implementacja fazy prototypu grywalnego.
