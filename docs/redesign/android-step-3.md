# Android-Redesign · Etappe 3: Terminal

Stand: Etappe 3 abgeschlossen · nächster Schritt: keiner im Einzelauftrag · 2026-12-19

## Alltag

- Aktiven Terminal-Chip antippen: Bottom-Sheet mit allen offenen Terminal-
  Sessions, einschließlich Hostname, Status-Punkt und Schließen. Andere Chips
  wechseln weiterhin direkt. Auswahl im Sheet aktiviert die Session und
  schließt das Sheet. Lange Berührung öffnet weiterhin die Tab-Aktionen.
- Schließen verwendet `TabCloseControl` und `closeSessionTabs`; gesperrte Tabs
  behalten den bestehenden Entsperrmechanismus. Nicht-Terminal-Tabs erscheinen
  nicht im Switcher. Status und Session-Liste folgen reaktiv dem Store.
- Snippets erscheinen als einzeilige, horizontal scrollende Chip-Leiste über
  den Extra-Keys; bei geöffnetem Keys-Drawer oberhalb des Drawers.
  Tippen fügt ins aktive Terminal ein, ohne automatisch auszuführen.
  Variablen verwenden den bestehenden globalen Eingabedialog.
- Terminal-Menü (⋮) → **Snippet-Leiste**: aus-/einblenden. Standard: sichtbar,
  sobald Snippets vorhanden sind. Einstellung bleibt gerätelokal gespeichert
  (`voltius-mobile-terminal-preferences`, vorhandenes Zustand-persist-Muster),
  ohne neue zentrale Sync-/Policy-Einstellung. Toggle im Menü nutzt `Toggle`.
- Liste und Leiste teilen Vault-Scope, alphabetische Sortierung, Ausschluss
  gelöschter Snippets und gespeicherter SQL-Abfragen sowie Einfüge-/Ausführpfad.
  Preview-Sperren bleiben wirksam. Ohne geeignetes verbundenes Terminal sind
  Chips deaktiviert; kein Ausweichen auf eine andere Session.
- Leiste verhindert Fokusübernahme durch Maus und öffnet die geschlossene
  Bildschirmtastatur nicht. Hardware-Keyboard-Erkennung und bisheriger
  Hardware-Keyboard-Zweig bleiben unverändert; Leiste folgt Extra-Keys-Sichtbarkeit.

## Dateien

- `src/components/mobile/MobileTerminalTopBar.tsx`: aktiven Chip öffnen,
  Switcher-Zustand, Toggle im Terminal-Menü.
- `src/components/mobile/sheets/MobileSessionSwitcherSheet.tsx`: vorhandenes
  `BottomSheet`, `useMobileSessions`, Status und Tab-Schließlogik.
- `src/components/mobile/MobileSnippetBar.tsx`, `MobileShell.tsx`: Chip-Leiste
  und Einbindung vor Extra-Keys/Drawer.
- `src/components/mobile/mobileTerminalPreferences.ts`: gerätelokale Präferenz.
- `src/components/mobile/mobileSnippetRun.ts`, `useMobileSnippets.ts`,
  `MobileSnippetList.tsx`: gemeinsame Helfer für Liste und Chip-Leiste.
- `src/components/mobile/MobileTerminalTopBar.test.tsx`,
  `MobileSnippetBar.test.tsx`: Auswahl, Terminal-Filter, Schließen, Toggle und
  Persistenz, Einfügen nach Session-Wechsel, Scope, Leerzustand, deaktivierte
  Eingabe, Preview-Sperre und Variablenweitergabe.
- `src/i18n/locales/{cs,de,en,fr,ja,pt,pt-PT,ru,tr,zh,zh-TW}/mobile.json`:
  Switcher-Titel mit Zähler und Toggle-Label; pt-BR erbt pt.
- `src/components/mobile/screens/mobileTerminalStrings.test.ts`: Prüfung aller
  zwölf aufgelösten Locales einschließlich Fallbacks und Zähler-Platzhalter.

## Verifikation

- `npx --no-install vitest run src/components/mobile src/components/shared
  --maxWorkers=2 --reporter=verbose`: **114 Dateien, 858 Tests grün**,
  einschließlich der zwölf aufgelösten Mobile-Locales.
- `npx --no-install tsc --noEmit`: **grün** nach allen Code-/Teständerungen.
- Zusätzliche JSON-/Label-/Zähler-Platzhalterprüfung: **11 Mobile-Locale-
  Dateien grün**; regionaler pt-BR-Fallback im Locale-Test enthalten.
- `git diff --check`: **grün**; Diff auf vermeidbare Kopien geprüft.

Der erste fokussierte Lauf scheiterte an einem unvollständigen Preview-Mock;
mit echtem Modul und gezieltem Spy bestehen die Tests. Zwei vollständige
Läufe ohne Fortschrittsausgabe wurden abgebrochen; der abschließende Lauf mit
ausführlichem Reporter lief in 60,81 Sekunden erfolgreich durch.
Keine Abhängigkeiten oder Lockfiles geändert.

## Grenzen und offene Punkte

- Joystick ausgelassen: konfigurierbare Pfeiltasten sind Teil der horizontal
  scrollbaren Reihe und besitzen bereits Wisch-/Haltegesten für
  Home/End/PgUp/PgDn. Zusätzliches Drag würde Gestenkonkurrenz und eine neue
  Gruppen-/Gestenaufteilung erfordern. `extraKeysCore`, `MobileExtraKeysRow`
  und Hardware-Keyboard-Logik unverändert.
- Kein Gerätetest oder visueller Android-Abgleich; kein Push oder Rollout.
- `graphify update .` nicht ausführbar (`graphify: command not found`);
  `graphify-out/` war vor der Änderung nicht vorhanden.
- Bereits vorhandene unversionierte `paseo.json` nicht Teil des Commits.
