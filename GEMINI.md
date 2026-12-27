# Reguły Workspace — 1v1 Tactical CQB Arena (Dodatek do `~/.gemini/GEMINI.md` i `AGENTS.md`)

> Globalne zasady pracy (zakaz pisania kodu przed `\go`, 4 fazy pracy, standardy jakości YAGNI/DRY, ocena pomysłów 1–10 i UX guardrails) ładowane są z globalnego `~/.gemini/GEMINI.md`. Pełny kontekst gry, mapa klas C# w `C:\Users\kubas\My project (1)` oraz protokół pamięci MCP `pamiec` znajdują się w `AGENTS.md`.

## 1. Dodatkowe Reguły Sterowania w Tym Projekcie
- **Rekomendacja Modelu przed `\go`:** Przed każdym planem wdrożenia (Faza 2) i przed oczekiwaniem na `\go`, agent ma obowiązek wskazać optymalny model do realizacji zadania (np. Gemini 4 Hydrogen / Neon vs Carbon) wraz ze zwięzłym uzasadnieniem kosztowo-wydajnościowym, minimalizując zużycie limitu tokenów.
- **Zamknięcie sesji (`\q`):**
  1. Wywołanie `session_close` w serwerze MCP `pamiec` (zapis streszczenia i konkretnego następnego kroku; `close_thread=true` jeśli wątek został ukończony).
  2. Aktualizacja `SESSIONS_LOG.md` (oraz `AGENTS.md`, jeśli doszedł nowy główny moduł gry).
  3. Wykonanie komend git w repozytorium dokumentacji: `git add .`, commit wg Conventional Commits (`feat:`, `fix:`, `docs:`, itp.) oraz `git push`.

## 2. Routing Skilli i Narzędzi MCP (Lazy Loading & Raportowanie)
- **Zasada Lazy Loading:** Nigdy nie czytaj plików `SKILL.md` ani schematów MCP na zapas. Otwieraj (`read_file`) wyłącznie skill lub schemat narzędzia niezbędny w bieżącym kroku.
- **Obowiązkowy wskaźnik w każdej odpowiedzi:** W każdej odpowiedzi wypisz zwięzłą linię:
  - `🔧 Aktywne skille: <lista nazw>` — jeśli załadowałeś/użyłeś konkretnych skilli, lub
  - `🔧 Aktywne skille: brak (zadanie ogólne)` — jeśli żaden skill nie był potrzebny.
- **Wykluczenia:** Nie używaj skilli ani narzędzi z wycofanych pluginów (`figma`, `mobbin`, `android-cli-plugin`, `graphify`, `superpowers`).

| Obszar zadania | Kiedy ładować | Aktywne skille / MCP |
| :--- | :--- | :--- |
| **A. Pamięć projektu** | Zapis trwałych decyzji/faktów, odczyt historii i zamykanie sesji | Skill `zapamietaj` + serwer MCP `pamiec` |
| **B. Dokumentacja API / Unity** | Weryfikacja aktualnej dokumentacji bibliotek i pakietów | Serwer MCP `context7` (`resolve-library-id` → `query-docs`) |
| **C. Wizualizacje & UI w czacie** | Interaktywne podglądy mechanik 2D HTML/Canvas, diagramy i symulacje | Wbudowany skill `generative_ui` (lub czysty ASCII dla `\v`) |
| **D. Tworzenie i edycja skilli** | Budowa nowych lokalnych skilli lub optymalizacja istniejących | Skill `skill-creator` |
| **E. Konfiguracja Antigravity** | Reguły `AGENTS.md`/`GEMINI.md`, pluginy, automatyzacje, workflowy | Wbudowane: `agy-customizations`, `plugin`, `automation`, `run-workflow`, `antigravity-guide` |
