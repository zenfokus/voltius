# Android-Redesign · Etappe 2: Listen

Stand: Etappe 2 abgeschlossen · nächster Schritt: keiner im Einzelauftrag · 2026-12-19

## Verhalten

- Root ohne Suche: Angepinnt nach effektivem Pin (inklusive persönlicher
  Team-Overrides), Zuletzt verbunden mit maximal fünf Hosts nach
  `Connection.last_used_at` absteigend, anschließend Alle Hosts alphabetisch.
- Alle Hosts enthält weiterhin sämtliche Hosts der bestehenden Listenebene,
  also auch angepinnte und zuletzt verwendete Hosts. Hosts innerhalb bekannter
  Ordner bleiben wie bisher in ihrem Ordner. Vault- und Preview-Scope bleiben
  wirksam; leere Sektionen entfallen.
- Suche und Ordneransicht bleiben flach, einschließlich bisheriger Sortierung.
- Root-Unterordner erscheinen als horizontal scrollende Chips. Tippen öffnet
  den Ordner; Long-Press und der Screenreader-Aktionsknopf öffnen die bisherigen
  Ordneraktionen, sofern Bearbeitungsrechte bestehen. Innerhalb von Ordnern
  bleiben Unterordner als Zeilen erreichbar; Breadcrumb führt zurück.
- Aktiver Root-Chip verwendet dieselbe tonale Fläche wie aktive Terminal-Tabs
  (`--m-surface-3`), ohne Rahmen. Sektionsüberschriften bleiben klein und ohne
  Versalien in `--t-text-dim`.

## Dateien

- `src/components/mobile/screens/MobileHostsScreen.tsx`: Sektionen, gemeinsame
  Host-Darstellung, Root-Kategorien.
- `src/components/mobile/folders/MobileFolderRow.tsx`: Chip-Variante mit
  gemeinsamen Interaktionen und Preview-Behandlung.
- `src/components/mobile/mobileChipStyle.ts` und `MobileTerminalTopBar.tsx`:
  gemeinsame tonale Chip-Farben für Kategorien und Terminal-Tabs.
- `src/i18n/locales/{cs,de,en,fr,ja,pt,pt-PT,ru,tr,zh,zh-TW}/mobile.json`:
  zwei neue Labels; pt-BR erbt pt gemäß bestehendem Locale-Fallback.
  „Alle Hosts“ nutzt den vorhandenen Schlüssel `home.allHosts.title`.
- `src/components/mobile/screens/MobileHostsScreen.test.tsx`: Root-Sektionen,
  Recent-Limit und Reihenfolge, Vault-Scope, reaktive effektive Pins,
  Suche, Verbinden, Ordnernavigation und beide Ordneraktionswege.
- `src/components/mobile/screens/mobileHostStrings.test.ts`: Labels für alle
  zwölf aufgelösten Locales einschließlich regionaler Fallbacks.
- `docs/redesign/android-step-2.md`: Verhalten, Dateien und Prüfergebnis.

## Verifikation

- `pnpm exec vitest run src/components/mobile src/components/shared --maxWorkers=2`:
  **111 Dateien, 829 Tests grün**. Die vier neuen Screen-Tests sind enthalten.
- Anschließend ergänzter Locale-Test separat:
  `pnpm exec vitest run src/components/mobile/screens/mobileHostStrings.test.ts`:
  **1 Datei, 12 Tests grün**.
- `pnpm exec tsc --noEmit`: **grün**, auch nach Ergänzung beider Testdateien.
- `git diff --check`: **grün**; Diff auf vermeidbare Kopien geprüft.

Alle pnpm-Aufrufe verwenden `pnpm_config_verify_deps_before_run=false`, damit
pnpm die vorhandene Installation nutzt. Der voreingestellte automatische
Installationsversuch scheiterte am Store-Zugriff beziehungsweise fehlender
TTY-Bestätigung zur Neuerstellung von `node_modules`. Keine Abhängigkeiten oder
Lockfiles geändert. Der erste uneingeschränkt parallele Vitest-Lauf hatte drei
Timeouts in bestehenden Header-/SFTP-Tests; mit zwei Workern bestehen diese
Tests ohne Code- oder Timeout-Anpassungen.

## Grenzen und offene Punkte

- Keine funktionalen Restarbeiten im Einzelauftrag. Kein Push oder Rollout.
- Kein Gerätetest oder visueller Android-Abgleich ausgeführt.
- `last_used_at` ist bereits im Connection-Store vorhanden und wird durch die
  bestehenden Session-/SFTP-Pfade gepflegt. Kein neues Backend-Feld, kein neuer
  Store. Die Sektion folgt dieser vorhandenen Nutzungszeit, keinem zusätzlichen
  Audit ausschließlich erfolgreich abgeschlossener SSH-Verbindungen.
- `graphify update .`: nicht ausführbar (`graphify: command not found`);
  `graphify-out/` war bereits vor der Änderung nicht vorhanden.
