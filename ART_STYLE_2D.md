# ART_STYLE_2D — Biblia Stylu Wizualnego (1v1 Tactical CQB Arena)

**Status:** Zatwierdzony kanon wizualny (od 14.12.2026)  
**Referencja bazowa:** Koncept *Nano Banana* (`wall_breach_concept` — ciemny operator taktyczny, zniszczalna ściana drewniana z poszarpanym wyłomem, niezniszczalny szary beton, szara szachownica kafelków).  
**Docelowy projekt Unity:** `C:\Users\kubas\My project (1)` (Unity 6 URP 2D, rzut ortograficzny `90°`).

---

## 1. Fundamenty Wizualne (Zasady Bezwzględne)

1. **Rzut kamery:** Czysty `90°` ortograficzny *Top-Down* (zero izometrii, zero perspektywy zbieżnej).
2. **Kontur (Ink Outline):** Gruby, jednolity, ostry kontur w kolorze `#0D0D0F` wokół sylwetki głównej oraz cieńsze linie detalu wewnętrznego (`#17191D`) oddzielające panele, fałdy munduru, paski i krawędzie płyt.
3. **Cieniowanie (Cel-Shaded Comic Tactical):** 2–3 dyskretne tony na każdy materiał (baza, miękki highlight od strony lewej-górnej, wyraźny cień objętościowy po stronie prawej-dolnej). Brak gradientowego *AI slopu*, brak neonowych poświat, brak fotorealistycznego szumu.
4. **Głębia bez 3D (Contact Shadows):** Każdy element leżący nad podłogą (operator, ściany, skrzynie, rozrzucone deski) rzuca subtelny, miękki cień kontaktowy przesunięty lekko w prawo-dół (`+X/-Y` lub `+0.06, -0.06`), odrywając go wizualnie od kafelków.
5. **Orientacja assetów w Unity:** Wszystkie sprite'y postaci, broni i części modularnych są zorientowane **przodem w prawo (`+X`)**, z symetrią w osi `Y` (góra = lewa strona postaci `+Y`, dół = prawa strona postaci `-Y`).

---

## 2. Kanoniczna Paleta Kolorów

| Element | Kolor Bazowy | Highlight | Cień / Akcent | Przeznaczenie taktyczne |
| :--- | :--- | :--- | :--- | :--- |
| **Kontur zewnętrzny** | `#0D0D0F` | — | `#17191D` (detal) | Spójna kreska wszystkich obiektów |
| **Podłoga (kafelki)** | `#B5BAC0` / `#A6ABB2` | — | `#91969E` (fuga) | Neutralne, jasnoszare tło o niskim kontraście |
| **Operator — Atakujący (Hełm)** | `#4A4F53` | `#5C6266` | `#303438` + `#B2A89C` (rant) | Gładki, minimalistyczny hełm FAST bez ciężkich bocznych szyn |
| **Operator — Atakujący (Mundur/Rękawy)** | `#44494E` | `#52585E` | `#303439` | Ciemny grafit, gładkie ramiona wyłaniające się spod kamizelki |
| **Operator — Atakujący (Kamizelka/Plecak)** | `#565C49` | `#666C57` | `#3E4335` | Zwarty, minimalistyczny oliwkowy plecak + kamizelka (zero szumu MOLLE) |
| **Operator — Atakujący (Rękawice)** | `#544B3E` | `#665C4D` | `#3A342B` | Kompaktowe ciemne rękawice taktyczne |
| **Operator — Obrońca *(planowany)*** | `#9B8669` (Coyote Tan) | `#B59E7F` | `#6E5D47` + `#2E3A48` | Natychmiastowy kontrast 1v1 względem grafitu/oliwki |
| **Ściana Betonowa (Niezniszczalna)** | `#686F78` | `#7E8690` | `#484E56` | Chłodny, masywny żelbet — 100% *hard cover* |
| **Ściana Drewniana (Zniszczalna)** | `#96623E` | `#B0784E` | `#6E4326` | Ciepłe deski z wyraźnym usłojeniem — *soft wall* |
| **Świeże złamanie drewna (Drzazgi)** | `#DFB885` | `#F0CFA0` | `#B88B57` | Poszarpane końce wyłomu — natychmiastowa sygnalizacja dziury |
| **Opalenizna / Sadza wybuchu** | `#18181A` | — | `#2E2E32` (rozproszenie) | Organiczny ślad detonacji na podłodze |

---

## 3. Standard Assetów Modularnych (Operator2DRig)

Aby zachować pełną mechanikę **7 broni**, **Lean L/R** i płynnego **przekładania broni między ramionami**, operator używa modułowych sprite'ów PNG (`Assets/Sprites/Operator2D/`, `256 PPU`, pełne RGBA z wyciętym tłem):

| Plik | Warstwa (`sortingOrder`) | Rola w `Operator2DRig` |
| :--- | :---: | :--- |
| `ContactShadow` (proceduralny miękki dysk) | `5` | Miękki cień kontaktowy pod postacią |
| `ProceduralBezierArm2D` (Outline `8` / Fill `10` / Crease `11`) | `8–11` | Dynamiczne ciemnografitowe rękawy (`#383D43`) wyginające się pod każdą z 7 broni |
| `Operator_Shoulder_2D.png` | `12` | Masywne, zaokrąglone naramienniki munduru z fałdami i cel-shadingiem |
| `Operator_TorsoVest_2D.png` | `13` | Kamizelka Plate Carrier + oliwkowy plecak taktyczny i paski ramienne między barkami |
| `Operator_Glove_2D.png` | `14` | Ciemne rękawice taktyczne na chwycie i łożu broni |
| `Weapons2D/*.png` | `16` | Zestaw 7 szerokich broni 2D |
| `Operator_Helmet_2D.png` | `20` | Ciemnoszary hełm balistyczny FAST z rąbkiem gogli i paskami |

---

## 4. Wzorzec Promptu dla Nano Banana (Kolejne Modele)

Dla każdego kolejnego modelu w grze stosować ten blok bazowy:
> `Strict 90-degree orthographic top-down 2D tactical game sprite, facing RIGHT (+X), isolated on a pure flat solid white background (#FFFFFF) with ZERO ground shadow and ZERO floor tiles. Crisp hand-drawn comic-tactical vector cel-shading style with bold uniform black outer outline (#0D0D0F), subtle 2-tone shading (top-left light, bottom-right shadow), crisp internal panel/fold ink lines, no neon glow, no 3D perspective tilt, centered cleanly with generous white margin around the entire object.`

---

## 5. Katalog Planowanych Modeli w Tym Stylu

1. **Operator Atakujący (Grafit + Oliwka)** — *w trakcie wdrożenia* (4 modularne części PNG).
2. **Operator Obrońca (Coyote Tan + Granat)** — kontrastowy zestaw 4 części PNG dla wyraźnej czytelności 1v1.
3. **Zestaw Ścian 2D:**
   - Beton (prosty moduł, narożnik L, łącznik T) — niezniszczalny.
   - Drewno (prosty moduł, 4 poszarpane końcówki wyłomu *Breach Caps*, 6 wariantów połamanych desek/drzazg, decal sadzy).
4. **Osłony i Rekwizyty CQB (Props):**
   - Drewniana skrzynia magazynowa (zniszczalna/osłona), metalowa beczka, betonowy filar, drzwi drewniane z klamką, serwer/biurko na bombsite.
5. **Gadżety Taktyczne:**
   - Ładunek C4 / Bomba, granat odłamkowy, granat błyskowo-hukowy (flashbang).
