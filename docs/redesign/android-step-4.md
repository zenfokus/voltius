# Android-Redesign · Etappe 4: Navigation

Stand: Etappe 4/6 Navigation abgeschlossen · Nav-Polish mit überlagernder Nav abgeschlossen · nächster Schritt: Etappe 5 Settings separat beauftragen · 2026-12-19

## Alltag

- Bottom-Nav: **Vaults · Connections · Settings**, schwebende Glas-Kapsel
  mit sichtbaren Labels, lokalen Icons und übersetzten zugänglichen Namen.
  Darstellung und Abstände: [Nav-Polish](#nav-polish).
- **Vaults** zeigt weiterhin Hosts inklusive Vault-Wahl, Suche, Ordnern,
  angepinnten und zuletzt verwendeten Hosts. **Vault-Kategorien** klappt eine
  Kategorienliste auf: Hosts, Snippets, SFTP und sämtliche bisherigen More-Ziele.
  Keychain, Port Forwarding, Known Hosts, Mitglieder, Logs, Vault-Verwaltung,
  Account/Anmeldung, Import/Export und Einstellungen bleiben dadurch erreichbar.
  Die Liste verwendet denselben Inhalt wie Settings und wird erst beim Öffnen
  gemountet. Snippets und SFTP besitzen einen Rückweg zu Vaults.
- **Connections** zeigt sämtliche offenen Terminal-Sessions als reaktive Karten
  mit Host beziehungsweise Session-Titel und übersetztem Status. Datenbank- und
  Desktop-Pane-Sessions bleiben in ihren bisherigen Navigationswegen.
  **Recent connections** zeigt maximal fünf zuletzt verwendete Terminal-Hosts
  im bestehenden Vault-/Preview-Scope, absteigend nach `last_used_at`.
  Tippen auf eine Session aktiviert sie und öffnet das Terminal; Tippen auf
  einen letzten Host nutzt unverändert `useOpenHost`, inklusive Preview-Sperren.
- **Settings** enthält den bisherigen More-/Settings-Inhalt. Native neue
  Einstellungsseiten gehören zur separaten Etappe 5.
- **Terminal** ist ein Vollbild-Overlay ohne sichtbare Bottom-Nav. Zurück-Pfeil
  und Android-Zurück führen zum vorherigen Tab, einschließlich Connections.
  Auch der leere Terminalzustand besitzt einen Zurück-Pfeil.
- **Sessions-Dock** erscheint erst nach Verlassen des Terminals bei weiterhin
  offenen Terminal-Sessions, direkt über der Icon-Leiste als vollständig
  gerundete Pille. Links Status-Punkt und aktive Session, rechts Status;
  Tippen öffnet das Terminal. Falls die aktive Session kein Terminal ist,
  zeigt es die erste vorhandene Terminal-Session. Ohne Sessions oder bei
  Vollbildseiten verschwindet es. Snackbars berücksichtigen die Dock-Höhe.

## Dateien

- `src/components/mobile/BottomTabBar.tsx`: drei Icon-/Label-Ziele, Glas-Indikator,
  Badge für Terminal-Sessions, Safe-Area und zugängliche Namen.
- `src/components/mobile/MobileSegmentedButtons.tsx`: bisherige Akzentfarbe
  lokal behalten, unabhängig von der Bottom-Nav-Gestaltung.
- `src/components/mobile/mobileNavigation.ts`: reine mobile Darstellungszustände
  für Connections, Terminal-Rückkehr und Dock; Adapter zum bestehenden Nav-Store.
  Interne Ziele `hosts`, `terminal`, `snippets`, `sftp`, `more` bleiben für
  bestehende Aufrufer erhalten; bestehender Datenbank-Schließschutz bleibt aktiv.
- `src/components/mobile/MobileShell.tsx`, `MobileTerminalTopBar.tsx`,
  `screens/MobileTerminalScreen.tsx`: Overlay, Rückkehr, Android-Back und Dock.
  `MobileSessionLayer` und `MobileSessionView` bleiben unverändert und gemountet.
- `src/components/mobile/MobileSessionCard.tsx`,
  `screens/MobileConnectionsScreen.tsx`: gemeinsame Karten für Live-Liste und
  Dock; bestehende Helfer für Session-Auswahl, Status und letzte Hosts.
- `src/components/mobile/MobileVaultCategories.tsx`,
  `screens/MobileHostsScreen.tsx`, `screens/MobileMoreScreen.tsx`,
  `panels/MobileSftpScreen.tsx`: Kategorien und Rückwege.
- `src/components/mobile/mobileNavigation.test.tsx`,
  `MobileShell.preview.test.tsx`: Tab-Ziele, Erreichbarkeit, Scope und Recent-
  Reihenfolge, reaktiver Status, Datenbank-Schließschutz, Overlay, Android-Back,
  Erhalt der Session-Layer, Dock-Lebenszyklus und Icon-/Pillen-Gestaltung.
- `src/i18n/locales/{cs,de,en,fr,ja,pt,pt-PT,ru,tr,zh,zh-TW}/mobile.json` und
  `src/components/mobile/screens/mobileNavigationStrings.test.ts`:
  Navigations-/Statuslabels in allen zwölf aufgelösten Mobile-Locales,
  einschließlich pt-BR über den bestehenden pt-Fallback.

## Verifikation

- `npx --no-install vitest run src/components/mobile src/components/shared
  --maxWorkers=2`: **116 Dateien, 906 Tests grün**,
  einschließlich aller zwölf aufgelösten Mobile-Locales und Fallbacks.
- `npx --no-install tsc --noEmit`: **grün** nach allen Code-/Teständerungen.
- Zusätzliche JSON-/Navigationslabel-/Statusprüfung: **11 Locale-Dateien grün**.
- `git diff --check`: **grün**; Diff auf vermeidbare Kopien geprüft.
- Nav-Polish: sichtbare Labels, Auswahl-/Icon-Wechsel, absolute Nav mit
  Safe-Area-Abständen, Scroll-Helfer, FAB und Glas-Dock geprüft.
  Shell-Integration: Clearance bei Terminal/Vollbildseiten abgeschaltet,
  Preview-Entwurfsleiste über der Nav und Session-Layer weiterhin erhalten.
- Bestehende Test-Hinweise zu nicht vorhandener Tauri-`invoke`-Bridge im
  DOM-Testlauf bleiben ohne fehlgeschlagene Tests. Zwei Worker wie in Etappe 3
  begrenzen die Parallelität für die vorhandenen Header-/SFTP-Tests.
- Keine Abhängigkeiten oder Lockfiles geändert.

## Grenzen und offene Punkte

- Kein Android-Gerätetest oder visueller Geräteabgleich ausgeführt.
- Session-Karten zeigen Host und Status gemäß beauftragter Alternative.
  Kein zusätzlicher Zugriff auf Terminal-Puffer oder Terminal-Ausgaben.
- Kein neues Quick-Connect-Feld im Connections-Tab; vorhandene Host-Auswahl
  und Verbindungswege bleiben nutzbar. Neue Settings-Seiten folgen in Etappe 5.
- Terminal-/SSH-Logik, Hardware-Keyboard-Erkennung, zentrale Stores und
  Desktop-Komponenten unverändert. Kein Push oder Rollout.
- Bereits vorhandene unversionierte `paseo.json` nicht Teil des Commits.

## Nav-Polish

- Nav als vollständig gerundete Kapsel mit 12 px Seiten-/Bodenabstand;
  Safe-Area unten zusätzlich, seitliche Safe-Area weiterhin über MobileShell.
  Fläche aus `--m-surface-1` mit 78 % Deckkraft, `blur(20px)` und
  `saturate(1.4)`, weißem 10-%-Innenrand und weichem Schatten.
  Ohne Backdrop-Filter bleibt die Surface deckend, auch ohne WebKit-Präfix.
- Lokale SVGs in `MobileTabIcon.tsx`: Tresor mit Rundschloss,
  Terminal-Prompt, Zahnrad mit Slidern; 24 px, gerundete Linienenden.
  Aktiv gefüllte Silhouette, Icon und 11-px-Label in `--t-accent`,
  inaktiv `--t-text-dim`. Keine Icon-Abfrage, Abhängigkeit oder neue Strings.
  Aktive Kapsel in `--m-surface-3`; Transform-/Opacity-Wechsel 180 ms,
  bei `prefers-reduced-motion` ohne Übergang. Tastaturfokus mit Akzentring.
- Sessions-Dock nutzt dieselbe Glasfläche und Seitenabstände, 12 px über
  der Nav, absolut über dem Inhalt (64 px Höhe).
  Nav ebenfalls absolut am unteren Shellrand: Tab-Inhalt reicht bis unten,
  Listen, Karten und Settings scrollen sichtbar unter der Glasfläche durch.
  Kein reservierter Hintergrundstreifen; Glasfüllung weiterhin 78 % + Blur.
- Gemeinsame Klasse `mobile-nav-scroll`: unteres Scroll-Padding über
  `--m-nav-clear` (64 + 12 + 12 px + Safe-Area), bei versteckter Nav 0.
  Hosts, Connections, GroupedSettings, Snippets und SFTP nutzen denselben
  Helfer; Community-Liste und Detailansicht dieselbe CSS-Regel.
  Bei zwei SFTP-Panes erhält nur die untere Liste den Abstand.
  Sichtbares Dock addiert `--m-dock-clear` (64 + 12 px); FAB und
  Transfermeldungen bleiben damit über den Kapseln erreichbar.
  Settings behalten zusätzlich 24 px Endabstand; Hosts ihren FAB-Freiraum.
  Preview-Entwurfsaktionen schweben ebenfalls darüber, mit gemeinsamem
  Zusatzabstand `--m-draft-clear` (56 + 12 px).
  Snackbar-Erkennung berücksichtigt weiterhin Nav und Dock.
- Terminal bleibt vollflächig ohne Nav; Terminal- und Hardware-Keyboard-Code
  unverändert. Bestehende Navigation, Session-Layer und Dock-Lebenszyklus
  durch Integrationstests abgedeckt. Kein Geräte-/Sichttest ausgeführt.
