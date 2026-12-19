# Android-Redesign · Etappe 5: Settings

Stand: Etappe 5/6 Settings, Vault-Kategorien und Settings-Gruppen nachgearbeitet · nächster Schritt: keiner im Auftrag; lokal abgeschlossen, kein Push · 2026-12-19

## Alltag

Dritter Tab **Settings**: sechs gruppierte Kartenlisten für Konto/Sync,
Darstellung, Terminal, Verbindungen & Dateien, Sicherheit und Sonstiges. Kleine Überschriften in
normaler Schreibweise und `--t-text-dim`; Karten mit `--m-surface-1`,
Auswahlflächen mit `--m-surface-2`, gedrückte Zeilen mit `--m-surface-3`,
Radius `--r-card`. Keine Statuskante. Inhalt scrollt oberhalb der vorhandenen
Bottom-Nav und des Sessions-Docks.

Direkte Theme-Wahl: Introitus, Introitus Light und AMOLED Black mit Farbfeld,
Beschriftung und `aria-pressed`. Auswahl setzt vorhandene Theme-Automation
auf manuell; weitere Themes, eigene Themes, Marketplace und Automation bleiben
unter Darstellung erreichbar. Schriftzeile zeigt aktive Schriftfamilie und
effektive Größe und öffnet Darstellung mit bestehenden Schriftreglern.
Extra-Keys öffnet denselben Editor wie Terminal und bisherige Settings.
Snippet-Leiste schaltet dieselbe lokale, persistierte Präferenz wie das
Terminal-Menü; keine neue Store- oder Sync-Kennung.

**Alle Einstellungen** öffnet die vollständige bestehende mobile Settings-Liste
mit Suche, geänderten Einstellungen, Zurücksetzen und Plugin-Unterseiten.
Unterseiten verwenden unverändert bestehende Overlay-/Zurück-Navigation.
**Über Introitus** öffnet die bestehende About-Seite.

## Inventar vorher / nachher

Vor Umsetzung anhand `MobileMoreScreen.tsx`, `settingsNav.ts`,
`settingsMobileCore.ts` und `MobileSettings.tsx` erhoben.
Die Tabelle erfasst sämtliche bisherigen More-Einträge und sämtliche
mobilen Settings-Listeneinträge. Inhalte der Zielseiten bleiben unverändert,
einschließlich bedingter Konto-, Sicherheits-, Sync- und Plugin-Funktionen.

| Vorher | Nachher: Gruppe / Ziel |
| --- | --- |
| More: Vault-Einstellungen, bei aktivem verwaltbarem Vault | Konto & Sync / dieselbe Vault-Unterseite |
| More: Konto mit E-Mail und Plan, bei Anmeldung | Konto & Sync / dieselbe Konto-Unterseite, Plan weiterhin sichtbar |
| More: Anmelden zum Synchronisieren, ohne Anmeldung | Konto & Sync / derselbe Anmeldedialog |
| More: Keychain | Sicherheit / dieselbe Keychain-Unterseite |
| More: Port Forwarding | Verbindungen & Dateien / dieselbe Port-Forwarding-Unterseite |
| More: Known Hosts | Sicherheit / dieselbe Known-Hosts-Unterseite |
| More: Mitglieder | Konto & Sync / dieselbe Mitglieder-Unterseite |
| More: Logs | Sicherheit / dieselbe Logs-Unterseite |
| More: Import/Export | Sonstiges / derselbe Dialog, Preview-Sperre mit Begründung erhalten |
| More: Einstellungen | Sonstiges / Alle Einstellungen, vollständige bestehende Liste |
| Settings: Suche | Alle Einstellungen / bestehende Suche über alle Settings |
| Settings: Geänderte Einstellungen, Zurücksetzen | Alle Einstellungen / bestehende Änderungsliste und Reset |
| Settings: Darstellung | Darstellung / dieselbe Unterseite; zusätzlich direkte Theme-Wahl und Schriftzeile |
| Settings: Konto | Sicherheit / dieselbe Konto-Settings-Seite mit Sperre, Authentifizierung, Sitzungen, Passwort und Backups |
| Settings: Sync | Konto & Sync / dieselbe Sync-Unterseite |
| Settings: Plugins und dynamische Plugin-Unterseiten | Sonstiges / Plugins; dynamische Unterseiten zusätzlich über Alle Einstellungen |
| Settings: Integrationen | Sonstiges / dieselbe Integrationen-Unterseite |
| Settings: Terminal | Terminal / dieselbe Terminal-Unterseite; zusätzlich direkter Extra-Keys-Editor |
| Settings: SFTP | Verbindungen & Dateien / dieselbe SFTP-Settings-Seite |
| Settings: Port Forwarding | Verbindungen & Dateien / dieselbe Port-Forwarding-Settings-Seite |
| Settings: Hosts | Verbindungen & Dateien / dieselbe Hosts-Settings-Seite |
| Settings: Diagnostik | Sonstiges / dieselbe Diagnostik-Unterseite |
| Settings: Über | Sonstiges / Über Introitus, dieselbe About-Unterseite |
| Vault-Kategorien: Hosts, Snippets, SFTP und sämtliche More-Ziele | Nacharbeit: ausschließlich Snippets und SFTP als direkte Chips im Root ohne Suche; sämtliche Verwaltungsziele ausschließlich in Settings |
| Settings: Geräte, Tastaturkürzel | Bereits vorher mobil ausgeblendet; unverändert |
| Settings: Tab-Gruppierung, Drag-selects-text | Bereits vorher mobil ausgeblendete Toggles; unverändert |
| Terminal-Menü: Snippet-Leiste | Terminal-Menü unverändert; zusätzlich Settings / Terminal, dieselbe Präferenz |

## Dateien

- `src/components/mobile/screens/MobileGroupedSettings.tsx`: neue Tab-Startseite,
  Gruppen, zugängliche Theme-Auswahl, Schriftwert, Extra-Keys und Snippet-Schalter;
  bestehende Stores, Preview-Sperren und Navigationsziele wiederverwendet.
- `src/components/mobile/screens/MobileMoreScreen.tsx`: Tab auf neue Startseite
  umgestellt; nach Nacharbeit nur noch Re-Export der Settings-Startseite,
  doppelter More-Inhalt vollständig entfernt.
- `src/components/mobile/screens/MobileMoreScreen.test.tsx`: Gruppierung,
  alle mobilen Settings-Ziele, More-Ziele, Konto/Plan, Anmeldung, Schrift,
  Import/Export samt Preview-Sperre, Theme-Wechsel und persistierter Schalter.
- `src/components/mobile/screens/mobileNavigationStrings.test.ts`:
  Settings-Gruppen in allen zwölf aufgelösten Mobile-Locales geprüft.
- `src/i18n/locales/{cs,de,en,fr,ja,pt,pt-PT,ru,tr,zh,zh-TW}/mobile.json`:
  acht neue Labels je Datei; pt-BR nutzt weiterhin pt-Fallback.
- Dieses Dokument: Stand, vollständiges Navigationsinventar und Prüfungen.

## Verifikation

- `npx --no-install vitest run src/components/mobile src/components/shared
  --maxWorkers=2`: **116 Dateien, 903 Tests bestanden**.
- `npx --no-install tsc --noEmit`: **bestanden**.
- `npx --no-install vitest run src/i18n --maxWorkers=2`:
  **4 Dateien, 66 Tests bestanden**, einschließlich Key-Parität und Pluralformen.
- Settings-/Navigationslabels: **24 Tests bestanden** für alle zwölf
  aufgelösten Mobile-Locales einschließlich pt-BR-Fallback.
- Zusätzliche JSON-Prüfung aller elf Mobile-Locale-Dateien: acht vollständige,
  nicht leere Settings-Labels im korrekten `mobile`-Namespace.
- `git diff --check`: **bestanden**.
- Komponentenlauf mit zwei Workern wie in Etappe 4; Logo für den Lauf
  temporär von `logo.svg.off` nach `logo.svg` verschoben und per EXIT-Trap
  zurückgestellt. Keine Logo-Import-Mocks oder dauerhaften Logo-Änderungen.
- Keine Abhängigkeiten oder Lockfiles geändert.

## Offene Punkte und Grenzen

- Kein Android-Gerätetest oder visueller Geräteabgleich ausgeführt.
- Detaillierte Settings-Unterseiten behalten bestehende Darstellung und Logik;
  Umsetzung auf mobile Tab-Startseite begrenzt. Keine Desktop-Dateien geändert.
- Keine neuen Sicherheits- oder Sync-Funktionen; bestehende Ziele erhalten.
- Branch `feat/android-redesign-etappe1`; ausschließlich lokaler Commit,
  kein Push und kein Rollout. `paseo.json` nicht Teil des Commits.
- `logo.svg.off` bleibt außerhalb des Commits; Logo ausschließlich für
  Komponentenprüfung vorübergehend zurückbenannt und danach zurückgestellt.


## Nacharbeit: schlanke Vault-Kategorien

Separater Folgeauftrag und zweiter lokaler Commit nach Etappe 5.

### Problem und Verhalten

Das frühere Akkordeon mountete nochmals den gesamten More-Inhalt mit
Verwaltungs- und Settings-Zielen. Es benötigte zwei Taps und erschien auch
innerhalb von Ordnern und bei aktiver Suche.

Jetzt zeigt Vaults ausschließlich **Snippets** und **SFTP** als direkte Chips
mit jeweils einem Tap. Die Zeile erscheint nur im Root ohne Suchtext und
kehrt nach Löschen der Suche beziehungsweise Rückkehr zum Root zurück.
Kein Akkordeon, kein Hosts-Chip und keine Verwaltungsziele in dieser Zeile.
Keychain, Port Forwarding, Known Hosts, Mitglieder, Logs, Import/Export und
Vault-Einstellungen bleiben über die gruppierte Settings-Startseite erreichbar.
Die bestehende Host-Ordnernavigation bleibt erhalten.

Snippets verwendet für den Rückweg zu Vaults denselben `MobilePanelHeader`
wie SFTP mit `vt-icon-btn`, Pfeil-Icon und übersetztem zugänglichem Namen.
`backLabel` ist ein optionaler Header-Parameter; bestehende Aufrufer unverändert.
Keine neuen Strings; vorhandene Mobile-/Entity-Labels in allen Locales genutzt.

### Zusätzliche Dateien und Tests

- `MobileVaultCategories.tsx`: zwei direkte Chips, kein More-Screen-Import.
- `screens/MobileHostsScreen.tsx`: Sichtbarkeit über vorhandenen Root-/Suchzustand.
- `screens/MobileMoreScreen.tsx`: redundante Kategorien-/More-Implementierung entfernt.
- `MobileShell.tsx`, `panels/MobilePanelHeader.tsx`: gemeinsamer Rückweg-Header.
- `mobileNavigation.test.tsx`: exakt zwei Ziele, direktes Navigieren,
  kein Akkordeon und keine More-Einträge.
- `screens/MobileHostsScreen.test.tsx`: Root, Suche, Unterordner und Rückkehr.
- `MobileShell.preview.test.tsx`: Header-Stil, zugänglicher Name und Rückweg;
  vorhandene Settings-Zieltests sichern weiterhin alle Verwaltungsziele.

### Verifikation der Nacharbeit

- `npx --no-install vitest run src/components/mobile src/components/shared
  --maxWorkers=2`: **116 Dateien, 905 Tests bestanden**.
- `npx --no-install tsc --noEmit`: **bestanden**.
- `git diff --check`: **bestanden**.
- Keine Locale-Änderungen erforderlich; vorhandene Labels wiederverwendet.
- Logo ausschließlich für Komponentenlauf vorübergehend zurückbenannt und
  per EXIT-Trap wieder als `logo.svg.off` hergestellt; nicht im Commit.
- Kein Geräte-/Sichttest, kein Push, kein Rollout; `paseo.json` ausgeschlossen.


## Nacharbeit: eindeutige Settings-Zeilen und Verbindungsgruppe

Emulatorbefund: Tunnel-Verwaltung und Einstellungsseite hießen beide
**Port Forwarding**. Terminal enthielt zusätzlich Datei- und Verbindungsthemen;
weitere Settings-Labels kollidierten mit Gruppen oder Funktionszielen.

### Alltag und Ziele

- **Terminal** enthält ausschließlich Extra-Keys, Snippet-Leiste und
  **Terminal-Einstellungen**.
- **Verbindungen & Dateien** enthält **Port Forwarding** (Tunnel-Verwaltung),
  **Port-Forwarding-Einstellungen**, **SFTP-Einstellungen** und
  **Host-Einstellungen**, in dieser Reihenfolge.
- **Darstellungseinstellungen** unterscheidet die Unterseite von der Gruppe
  Darstellung. SFTP- und Host-Einstellungen unterscheiden sich ebenso von
  den Funktionszielen in der mobilen Navigation.
- Bestehende `data-more-page`-Kennungen, SettingsSection-Werte,
  Overlay-/Zurück-Navigation und More-Page-Ziele bleiben erhalten.
- `mobile.settingsRows.*` enthält fünf explizite Einstellungslabels;
  `mobile.settingsGroups.connectionsFiles` den neuen Gruppentitel.
  Alle elf Mobile-Locale-Dateien enthalten übersetzte Werte;
  pt-BR übernimmt sie weiterhin über den pt-Fallback.

### Zusätzliche Regressionstests

- Exakte Gruppenreihenfolge und Zuordnung aller Terminal-/Verbindungszeilen,
  einschließlich Snippet-Schalter und eindeutigem zugänglichem Zeilennamen.
- Tunnel-Verwaltung und Einstellungsseiten getrennt anklicken;
  ursprüngliche Navigationsziele sämtlicher Settings-/More-Seiten prüfen.
- Neue Keys und nicht leere Übersetzungen in jeder Mobile-Datei sowie in
  allen zwölf aufgelösten Locales; Unterschiede zu bisherigen Nav-Labels,
  Gruppenüberschriften und Tunnel-Verwaltung prüfen.

### Verifikation der Settings-Nacharbeit

- `npx --no-install vitest run src/components/mobile src/components/shared
  src/i18n --maxWorkers=2`: **120 Dateien, 997 Tests bestanden**.
- `npx --no-install tsc --noEmit`: **bestanden**.
- Settings-Komponententest separat: **12 Tests bestanden**;
  Navigations-/Settings-Strings separat: **47 Tests bestanden**.
- `git diff --check`: **bestanden**.
- Erster Lauf ohne Worker-Limit nach Timeout im bestehenden SFTP-Test
  abgebrochen; Gesamtlauf mit zwei Workern wie zuvor erfolgreich.
  SFTP-Datei zusätzlich separat: **6 Tests bestanden**.
- Logo für erfolgreichen Komponentenlauf vorübergehend von `logo.svg.off`
  nach `logo.svg` verschoben und per EXIT-Trap zurückgestellt.
- Kein erneuter Emulator-/Sichttest, kein Push und kein Rollout.
  `paseo.json` und Logo-Zustand ausgeschlossen; Commit ausschließlich lokal
  auf `feat/android-redesign-etappe1`.
