# Android-Redesign · Etappe 6: Vaults und Connections

Stand: Etappe 6/6 Vaults und Connections, Dock-/Karten-/Auswahl-Nachbesserung · nächster Schritt: Android-Build und Geräteprüfung durch Nutzer · 2026-12-20

## Alltag

**Vaults** zeigt Terminion, Vault-Karte, Suche und sieben Kategorien.
Die Karte enthält Avatar, Namen, Privat/Team, Rollen, Nur-lesen-Hinweis und
bestehenden effektiven Sync-Status. Bei nur einem Vault bleibt sie eine
statische Titelzeile; auch bestehende Header bieten dann keinen Wechsel an.
Bei mehreren Vaults öffnet sie das bestehende Bottom-Sheet mit großen Zeilen,
Akzentrahmen für den aktiven Vault und unveränderten Verwaltungsaktionen
(⋮ oder Langdruck), Erstellen, Vault-Limit und verwaisten Vaults.
Verknüpfte lokale Vault-/Team-Einträge erscheinen nur einmal.
**Settings → Konto & Sync → Vaults** erreicht dieselbe Verwaltung auch mit
nur einem Vault, einschließlich Erstellen; die Karte bleibt ohne Wechselgeste.

Die Suche filtert Kategorien und findet Hosts nach Name, Adresse und Tags im
zugänglichen Vault. Treffer verbinden direkt; Langdruck öffnet Hostaktionen.

| Kategorie | Ziel und Anzahl |
| --- | --- |
| Gruppen | Bestehende Host-Ordnernavigation, Root als große Ordnerzeilen; Anzahl aller Verbindungsordner im zugänglichen Vault |
| Hosts | Bestehende Hostansicht mit Ordnernavigation; Anzahl Verbindungen im gewählten Vault |
| Snippets | Bestehender Screen einschließlich Community; vorhandene Snippet-Anzahl |
| Schlüssel | Bestehende Keychain einschließlich Identitäten; Schlüsselanzahl |
| Port Forwarding | Bestehende Tunnelverwaltung; Regelanzahl |
| Known Hosts | Bestehender geräteweiter Screen; geräteweite Anzahl |
| Logs | Bestehender Screen mit Audit-Kontext und Berechtigungen; wie Mockup ohne Anzahl |

Zurück führt über den vorhandenen Stack zur Vault-Startseite.
**Settings → Verbindungen & Dateien → SFTP** öffnet die Dateiübertragung.
SFTP-, Port-Forwarding- und Host-Einstellungen bleiben eigenständige
Einstellungsseiten. Keychain, Tunnelverwaltung, Known Hosts und Logs entfallen
als doppelte Einträge in der gruppierten Settings-Startseite.

**Connections** zeigt Sitzungen, angepinnte Hosts und zuletzt verbundene Hosts.
Hosts mit Sitzung werden aus beiden Schnellstartlisten ausgeschlossen;
Pins erscheinen nicht nochmals unter Zuletzt. Zuletzt ist nach letzter Nutzung
geordnet und auf `RECENT_HOSTS_CAP` begrenzt, einschließlich Nicht-Terminal-Hosts.
Effektive Team-Pins, Verbindungsaufruf und Hostaktionen bleiben erhalten.
Die Host-Verwaltung selbst zeigt eine alphabetische Liste ohne diese Sektionen.

## Umsetzung und Prüfung

- Gemeinsame Helfer: `useMobileVaultEntries`, `MobileVaultIdentity`,
  `MobileVaultHostRow` und `MobileHostRow`; keine kopierten Hostkarten.
- Neue `vault-page`-Stackziele für Gruppen, Hosts und Snippets;
  übrige Kategorien verwenden vorhandene `more-page`-Ziele.
- Chip-Komponente `MobileVaultCategories` entfernt.
- Neue Labels in allen elf Mobile-Locale-Dateien; pt-BR nutzt pt-Fallback.
- Neue CSS-Regeln ausschließlich unter `html[data-android]`, mit bestehenden
  `--m-surface-*`-Tokens und `mobile-nav-scroll` für `--m-nav-clear`.
- Tests: Kategorien und Rücknavigation, Suche, Einzel-Vault, Switcher,
  Flat-Hostliste, Schnellstart-Entdoppelung und Recent-Cap, Settings-Ziele,
  Preview-Scope, Locale-Vollständigkeit und bestehende Mobile-Regressionen.
- Prüfkommandos: `npx --no-install vitest run src/components/mobile
  src/stores/mobileNavCore.test.ts src/i18n --maxWorkers=2` und
  `npx --no-install tsc --noEmit`; 83 Dateien / 704 Tests bestanden,
  Typprüfung bestanden. Gezielter Nachlauf: 4 Dateien / 38 Tests bestanden.
- `git diff --check` und Diff-/Duplikatprüfung bestanden; Mockup `vaults-a-v2.html` mit versioniert.
- Kein Android-Build, kein Rollout, keine Geräte-/Sichtprüfung durchgeführt.
- `logo.svg.off`, `paseo.json`, `vaults-variants.html` außerhalb des Commits.
  Fehlendes `logo.svg` ausschließlich für Tests aus HEAD rekonstruiert und
  anschließend wieder entfernt; `logo.svg.off` unverändert.

## Geräteprüfung durch Nutzer

Eigenen Android-Build erstellen und auf Gerät oder Emulator prüfen:
Vaults mit einem/mehreren Vaults, Team-Rollen und Nur-lesen, Wechsel samt Sync,
alle sieben Kategorien und Zurück, Ordnernavigation, Suche, SFTP über Settings,
Connections mit Sitzung/Pins/mehr als fünf Recents und überlappenden Hosts.
Insbesondere Schriftumbruch, Touch-Ziele und Abstand zur schwebenden Navigation
prüfen. Sichtbare App-Bezeichnung: Terminion.

## Nachbesserung: Connections, Settings-Icon und Terminalauswahl

- Connections verwendet für Live-Sitzungen dieselbe `MobileHostRow` wie Hosts,
  Angepinnt und Zuletzt: Avatar, Sitzungs-/Hostname und bekannter Endpunkt.
  Verbundene Sitzungen erhalten eine grüne Kante; andere Zustände und
  Schnellstartkarten eine graue, unabhängig vom Reachability-Ping.
  Sitzungen ohne gespeicherten Host bleiben mit Name und Status erreichbar;
  unbekannte Endpunkte werden nicht erfunden. Tipp aktiviert die bestehende
  Sitzung; Kurzstartkarten behalten Verbinden und Hostaktionen.
- Dock ausschließlich außerhalb von Connections; Vaults und Settings behalten
  das Dock nach Verlassen des Terminals. Dock-Ausblendung entfernt auch dessen
  Scroll-Abstand über den vorhandenen `data-mobile-dock-visible`-Mechanismus.
- Live und Zuletzt behalten übersetzte Leerhinweise; Angepinnt nur bei Inhalt.
- Settings-Icon: drei horizontale Schieberegler mit runden Knöpfen, 24er
  ViewBox, Strichstärke 1.7 und runde Linienenden; dasselbe Motiv im Mockup.
- Beim Verbergen/Schließen des Terminal-Layers auf Android wird eine dort
  verankerte DOM-Auswahl mit `removeAllRanges()` gelöscht. Auswahl in anderen
  Screens und auf anderen Plattformen bleibt erhalten; Terminals bleiben
  gemountet. Kein globaler Blur-Handler, keine Änderung an Clipboard/Xterm.
- Gezielter Prüflauf: fünf Dateien / 45 Tests bestanden; Typprüfung bestanden.
  Gesamter Mobile-Regressionslauf: 79 Dateien / 642 Tests bestanden
  (`npx --no-install vitest run src/components/mobile --maxWorkers=2`).
  Navigation nach abschließender Bereinigung separat: 20 Tests bestanden.
  `npx --no-install tsc --noEmit`, Diff- und Duplikatprüfung bestanden.
- Android-Build und Prüfung der nativen Copy/Share-Leiste am Gerät ausstehend,
  einschließlich Terminal verlassen, Dock-Rückkehr und Auswahl in anderen Tabs.
