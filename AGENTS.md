# AGENTS.md — Breach 1v1 (Tactical CQB Arena 2D)

Ten plik stanowi stałą konstytucję projektu ładowaną automatycznie w każdej sesji (**Antigravity**, **Codex**, **Claude Code**). Przeczytaj go i zastosuj protokół pamięci, aby użytkownik nigdy nie musiał powtarzać założeń gry.

---

## 1. Obowiązkowy Protokół Pamięci Lokalnej (Serwer MCP `pamiec`)

Projekt posiada trwałą pamięć między-sesyjną SQL + wektorową przez serwer MCP **`pamiec`** (`coding-agent`):

1. **ZANIM odpowiesz o stanie gry, architekturze lub zaczniesz planować:** wywołaj `memory_search`.
   - **Pułapka dwóch nazw projektu:** W bazie `pamiec` wpisy dotyczące tej gry widnieją pod `project: "1v1 arena"` ORAZ `project: "TacticalCQB"`. Szukaj z `project: null` (globalnie po słowach kluczowych `1v1 arena TacticalCQB ...`) lub odpytuj oba tagi, a pełny brief pobieraj też z warstwy `resource` (`memory_get_document`).
2. **Kontynuacja otwartych wątków:** Jeśli pierwszy prompt użytkownika dotyczy jednego z otwartych wątków wstrzykniętych na starcie sesji, wywołaj `thread_resume(thread_id)`. Jeśli nie dotyczy — nie recytuj listy wątków.
3. **Zapis trwałych ustaleń (`zapamietaj`):** Każdą nową decyzję projektową, preferencję lub lekcję po naprawionym błędzie zapisz przez `memory_save_fact` (najpierw sprawdź `memory_search` i w razie zmiany zaktualizuj istniejący wpis przez `memory_update_fact`).
4. **Zamknięcie sesji (`\q` lub czerwony próg okna kontekstu):** Obok aktualizacji `SESSIONS_LOG.md` zawsze wywołaj `session_close(summary, next_step, close_thread=...)`.

---

## 2. Co Tworzymy — Wizja i Filary Gry

- **Tytuł roboczy i gatunek:** *Breach 1v1 / Tactical CQB Arena* — kompetetywny, taktyczny shooter **1v1 CQB** w czystym rzucie z góry **2D Top-Down (`90°`)**, projektowany pod **mobile (Android `19.5:9`)** i testowany na bieżąco na **PC w Unity Editorze**.
- **Format meczu:** Krótkie, intensywne rundy (`1–2 min`) w formule **Atakujący vs Obrońca** (podłożenie / rozbrojenie ładunku / C4 na zamkniętych mapach typu killhouse, magazyn, biuro, bank) z niskim Time-to-Kill (TTK).
- **Kluczowe mechaniki odróżniające grę:**
  - **Wychylanie (`Lean L/R`) i zmiana ramienia:** Szybkie czyszczenie kątów (*slicing the pie*) z płynnym przełożeniem broni na zewnętrzne ramię (*shoulder swap*), przesunięciem korpusu zza osłony, strażnikiem kolizji ścian i przesunięciem kadru (*Lean Camera Shift*).
  - **Taktyczna destrukcja ścian (R6S-style):** Rozróżnienie niezniszczalnego żelbetu (**Beton / Hard Cover**) od segmentowych ścian drewnianych (**Drewno / Soft Wall**). Ostrzał z broni wybija wąskie dziury strzeleckie (*Murder Holes* — `1` segment `0.50 u`, przepuszcza pociski/laser, blokuje ciało operatora `Ø 0.75 u`), a wybuch C4/granatu wybija pełny wyłom (`2–3` segmenty) do wejścia.
  - **Smart Dual-Zone Mobile Controls:**
    - *Lewa dłoń:* Pływający joystick ruchu 360° (niezależna praca nóg: strafe, backpedal) + przyciski `LEAN L` i `LEAN R` w łuku nad joystickiem.
    - *Prawa dłoń:* Dwustrefowy joystick celowania i ognia — wewnętrzna szara strefa obraca lufę 360° bez strzału; wejście na zewnętrzny czerwony pierścień wyzwala ogień ze *Spray-Trackingiem* po obwodzie. Algorytm **Velocity Gating** blokuje przypadkowy strzał przy gwałtownym obrocie `180°` (wysoka prędkość kątowa $\omega$), a snajperki/granaty używają trybu *Release-to-Fire*.
  - **Widoczność Tactical Blueprint (Zero czerni *Echo Bullet*):** Brak minimapy i radaru. Układ budynku, ściany i meble poza polem widzenia są **zawsze widoczne** w ciemnogranatowym obrysie planu architektonicznego, natomiast wróg, jego laser i pułapki renderują się **wyłącznie w stożku FOV (~120°)**.
  - **Akustyka CQB i Zwiad (CCTV / Drony):** Fizyczne tłumienie dźwięku przez przegrody (drzwi `-30%`, beton `-70%`) oraz wizualne pierścienie fal dźwiękowych kroków na ścianach. Obrońca korzysta ze stałych kamer **CCTV** (niszczonych strzałem w segment muru, z martwym punktem **Blind Spot** bezpośrednio pod ścianą z kamerą), a Atakujący z dronów — podgląd na **Tactical Tablet Overlay** (`70–80%` ekranu, natychmiast zamykany dotknięciem joysticka ruchu lub ognia).
  - **Diegetic HUD:** Czysty lewy górny róg, symetryczny panel rundy/wyniku/zegara u góry na środku oraz **Diegetic Floating HP Bar** zawieszony bezpośrednio przy prawym boku operatora.

---

## 3. Żelazne Reguły Techniczne i Wizualne

- **Dwa powiązane katalogi (zawsze używaj właściwego!):**
  - **Projekt silnika Unity 6 (`6000.6.9f1`, URP 2D, New Input System):** `C:\Users\kubas\My project (1)` *(UWAGA: folder `C:\Users\kubas\My project` to stary, porzucony prototyp 3D — nigdy go nie edytuj!)*.
  - **Repozytorium dokumentacji, specyfikacji i mockupów (`git`):** `c:\Users\kubas\Downloads\1v1 arena`.
- **100% Czyste 2D (`90°` Orthographic Top-Down):** Zero 3D, zero 2.5D, zero pochylenia kamery `70°`/`80°`, zero izometrii. Wszystkie sprite'y postaci, broni i części modularnych zorientowane są **przodem w prawo (`+X`)**, z symetrią w osi `Y`.
- **Styl *Nano Banana Comic-Tactical* (szczegóły w `ART_STYLE_2D.md`):**
  - Jednolity, ostry czarny kontur zewnętrzny `#0D0D0F` + cieńsze linie detalu `#17191D`.
  - Cieniowanie cel-shaded (2–3 dyskretne tony: światło lewo-góra, cień prawo-dół) + miękki cień kontaktowy `+X/-Y`. Zakaz neonowych poświat, losowych gradientów i *AI slopu*.
  - Skala bazowa: `364 PPU` (modularny operator, tarcza, granat M67) oraz `256 PPU` (ściany, poligon), `Uncompressed`, `alphaIsTransparency = true`.
- **Zakaz proceduralnych VFX na `Texture2D`:** Nigdy nie maluj efektów (muzzle flash, dym, wybuchy) pętlami pikseli w C#. Używaj `image-generator` (Nano Banana) do sprite'ów PNG, `ParticleSystem` (iskry, dym `GunSmoke_2D.png`, łuski) oraz `AnimationCurve` / C2 smootherstep do odrzutu, trajektorii i animacji.
- **Zero ręcznego klikania w Unity & Weryfikacja kompilacji:**
  - Import sprite'ów i przebudowa sceny muszą odświeżać się automatycznie przez `[InitializeOnLoad]` w `Assets/Editor/AutoRefreshTacticalCQB.cs` (podbijaj `SessionKey` przy nowym wiringu/assetach).
  - Po każdym kroku w C# weryfikuj build: `dotnet build "C:\Users\kubas\My project (1)\Assembly-CSharp.csproj"` oraz `Assembly-CSharp-Editor.csproj` (`0` błędów).

---

## 4. Mapa Wdrożonych Systemów w `C:\Users\kubas\My project (1)` (Stan `v12` — 27.12.2026)

Nie buduj od zera mechanik, które już działają w `Assets/Scripts/TopDown2D/` i `Assets/Editor/`:

- **Operator 2D, Przegubowe Ramiona i Lean L/R:** `Operator2DController.cs`, `Operator2DRig.cs`, `ProceduralBezierArm2D.cs`, `FollowCamera2D.cs`, `Operator2DSpriteImporter.cs` — modularne warstwy PNG Atakującego (Grafit + Oliwka), przegubowa lewa ręka z wewnętrzną fałdą łokcia, płynny `Lean L/R` (`Q`/`E` tap=Toggle / hold=Hold + przyciski HUD) z bezkolizyjnym *shoulder swap* C2, strażnikiem ścian `CircleCast` i *Lean Camera Shift*.
- **7 Broni 2D, Strzelanie, Amunicja/Reload, VFX i Gunsmith:** `Weapon2DData.cs`, `Projectile2D.cs`, `TacticalMuzzleVFX2D.cs`, `WeaponAttachmentData.cs`, `WeaponAttachmentVisuals.cs`, `WeaponGunsmithUI.cs`, `CantedWeaponSpriteImporter.cs` — pełny zestaw 7 broni (`AK-74` `30/120`, `M4` `30/120`, `Uzi`, `Benelli M4`, `M1911`, `M249`, `M107`), system amunicji per-broń z 4-fazową animacją przeładowania **Tactical vs Empty Reload** (`R` / `Btn_Reload`, wyrzut pustego magazynka, szarpnięcie zamka, `AmmoHudPanel`), pociski, łuski, rozbłyski lufy oraz okno Gunsmith przed grą dla AK-74 i M4 (6 kategorii × 3 dodatki + canting broni przy leanie).
- **Dwuręczna Tarcza Balistyczna 2D:** `TacticalShield2D.cs` (`CarriedShieldHitbox2D` na `Kinematic Rigidbody2D`, `IBallisticShieldTarget`), `Shield2DSpriteImporter.cs` — równy chwyt oburącz (`T`/`8` i HUD `Btn_ShieldEquip`) z blokadą `Lean L/R`, bronią na plecach (`106°`) i sprężystym odrzutem ramion od trafień oraz ciężkie 4-fazowe wbijanie tarczy w ziemię (`0.72 s`, `F` i `Btn_ShieldDeploy`) z rozkładanymi podpórkami i strzelaniem znad krawędzi z bliska (`<= 1.25 u`).
- **Granat Odłamkowy M67:** `FragGrenade2D.cs` — pełna choreografia: ukośne zarzucenie broni na plecy (*Tactical Sling Sweep*), wyrwanie zawleczki i odrzut łyżki (`SpawnDetachedPart`), lot po łuku `HeightArcCurve` nad niskimi osłonami, odbicia od ścian, eksplozja URP `Light2D` + odłamki + dym + wybijanie ścian drewnianych (blokowane przez beton).
- **Ściany Segmentowe 2D i Poligon Strzelecki:** `Wall2D.cs`, `WallSegment2D.cs`, `SandbagCover2D.cs`, `RangeTarget2D.cs`, `Floor2DView.cs`, `Wall2DSandboxTester.cs`, `Sandbox2DSceneBuilder.cs` — beton vs zniszczalne drewno (*Murder Holes*, *Breach Caps*, odłamki z cieniem lotu), barykady z worków z piaskiem, statyczne i ruchome cele OPFOR na szynach (znikające w chmurze dymu po zabiciu, reset areny i amunicji pod `F5` / `Backspace`).
- **Mobile Touch HUD & Android:** `MobileInputManager.cs`, `VirtualJoystick.cs`, `MobileHUD2DSetup.cs`, `AndroidBuildCLI.cs`.

---

## 5. Co Robimy Dalej (Roadmapa do Pełnego Meczu 1v1)

1. **Pętla Meczu 1v1 i Balistyka Starcia:** Zestaw sprite'ów **Operatora Obrońcy** (*Coyote Tan + Granat*), mapa Killhouse z **Bombsitem**, mechanika **Ładunku C4 / Bomby** (podkładanie, rozbrajanie, zegar rundy, wynik meczu), **Diegetic Floating HP Bar** przy boku operatora oraz koncentryczne hitboxy 2D (korpus vs hełm/headshot + poziomy rozrzut `bloom` z *First-Shot Accuracy*).
2. **Widoczność FOV 2D & Akustyka:** Stożek widzenia **FOV (~120°)** spięty z warstwą **Tactical Blueprint** (ukrywanie wroga poza FOV przy stałej widoczności architektury) + propagacja dźwięku z tłumieniem ścian i pierścieniami kroków.
3. **Zwiad, Gadżety Wejścia i Przeciwnik:** Granat błyskowo-hukowy (**Flashbang**), stałe kamery **CCTV** z *Blind Spotem* / **Dron** + **Tactical Tablet Overlay** (`70–80%` ekranu), bot AI do testów solo oraz networking 1v1.

---

## 6. Dokumentacja Referencyjna (Czytaj na żądanie)

- `c:\Users\kubas\Downloads\1v1 arena\ART_STYLE_2D.md` — paleta HEX, warstwy `sortingOrder` i prompt bazowy Nano Banana.
- `c:\Users\kubas\Downloads\1v1 arena\GAME_SPEC.md` — szczegółowa specyfikacja UX Dual-Zone Joysticka, HUD i Tactical Blueprint.
- `c:\Users\kubas\Downloads\1v1 arena\SESSIONS_LOG.md` — pełna historia sesji i rozwiązanych problemów technicznych.
- `c:\Users\kubas\Downloads\1v1 arena\GEMINI.md` — protokół pracy (analiza przed `\go`, 4 fazy wdrożenia, ocena pomysłów 1–10, rekomendacja modelu).
