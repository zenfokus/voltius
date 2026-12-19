# Introitus: sichtbarer App-Name

Stand: Einzelauftrag Umbenennung · Umsetzung und Prüfungen abgeschlossen · nächster Schritt: keiner; lokaler Commit, kein Push · 2026-12-19

## Alltag

Die App erscheint als **Introitus**; vorhandene Installationen, Konten,
Backups, Themes und Sync-Verbindungen verwenden weiter ihre bisherigen
technischen Kennungen. Branch: `feat/android-redesign-etappe1`.
Kein Push und kein Rollout Bestandteil dieses Auftrags.

## Geändert

- Android: `app_name`, `main_activity_title`, lokalisierte
  Benachrichtigungstexte und sichtbare Beschreibungen verwalteter Einstellungen.
  Manifest-Labels verweisen bereits auf diese Ressourcen und bleiben referenziert.
- Tauri: `productName`, Hauptfenstertitel und Titel zusätzlicher Fenster;
  HTML-Titel, Splash, Anmeldung, About, Importformat-Anzeigenamen.
- Alle betroffenen Locale-Werte sämtlicher Sprachen, einschließlich
  tschechischer Beugungen; englische Artikel an „Introitus“ angepasst.
- Theme-Anzeigenamen **Introitus** und **Introitus Light**.
- Sichtbare Marketplace-/Plugin-Texte, native Dialog-/Berechtigungstexte,
  CLI-Hilfe und Meldungen sowie MCP-Fehlermeldungen.
- MSIX-Anzeigenamen, Linux-Authentifizierungsdialog, README-/Beitragsüberschriften,
  Logo-Alternativtext und Android-Doku-Titel; passende Assertions/Snapshots.

## Bewusst unverändert

- Bundle-/Package-IDs, Kotlin-Pfade, Klassen und JNI-/JavaScript-Bridges.
- Rust-/npm-Paketnamen, Binary-Namen, Dateinamen, Imports und `@voltius/ui`.
- Storage-Keys, Datenpfade (`.voltius`, `voltius-user-data`), Exporttypen,
  Protokollkennungen, Krypto-/KDF-/Keychain-Labels und interne Bezeichner.
- Theme-IDs `voltius` und `voltius-light`, CSS-Namen, Umgebungsvariablen.
- `voltius://`, Domains, URLs, API-/Update-Endpunkte, GitHub-Workflows.
- Originale Publisher-/Copyright-Zuordnung und tatsächliche Social-Handles.
- Gist-Beschreibung `Voltius Sync — do not edit manually`: persistierter
  Suchmarker für bestehende Gists, sowohl Schreiben als auch Lesen unverändert.
- `logo.svg` bleibt absichtlich fehlend; `logo.svg.off` bleibt unverändert.
  `paseo.json` bleibt außerhalb des Commits.

Tauri leitet aus `productName` auch Namen von Installationspaketen und
plattformabhängigen Installationsverzeichnissen ab. Diese Build-Auswirkung
folgt der ausdrücklich gewünschten Konfigurationsänderung; Cargo-Binaries
und explizite Datenpfade wurden nicht umbenannt. Installations-/Upgradeverhalten
auf Geräten wurde nicht geprüft.

## Grep-Report

Suchumfang: `src`, Android-Ressourcen/Manifest, native Rust-Anzeigetexte,
Tauri-Konfiguration, Plists, MSIX, Linux-Policy, HTML-Titel,
Remote-Desktop-Fehlertexte sowie README-/Doku-Überschriften.

```bash
rg -n 'Voltius' src src-tauri/gen/android/app/src/main/res \
  src-tauri/src src-tauri/tauri.conf.json index.html \
  public/terminal-window.html crates/voltius-desktop crates/voltius-db \
  packaging/msix/AppxManifest.xml src-tauri/Info*.plist \
  src-tauri/packaging/linux/com.voltius.app.policy
rg -n '^#{1,6} .*Voltius|<h1>Voltius' README.md docs --glob '*.md'
```

Verbleibende sichtbare Produktnamen im UI: **0 unbegründete Treffer**.
Alle 305 Locale-JSON-Dateien geprüft: 78.528 Werte,
1.534 umbenannte Werte; keine sichtbaren alten Produktnamen in Locale-Werten.
Locale-Keys, Interpolationen, URLs und technische `voltius`-Strings unverändert.

Begründete Treffer:

| Fundstelle | Grund |
| --- | --- |
| `AboutSection`, `WhatsNewModal` | Tatsächliche Handles `@VoltiusApp`, Repository `VoltiusApp/voltius` und URLs |
| `src/plugins/gist-sync/gist-api.ts` | Persistierter Gist-Suchmarker |
| `tauri.conf.json` | Originaler Publisher/Copyright und technische Kennungen |
| `crates/voltius-db`, RDP `CLIENT_NAME` | SQL-Dump-Erkennungsheader und interne Protokoll-/Client-Kennungen |
| Native Keychain-Diagnosen | Interne Backend-Beschreibungen, keine App-Titel |
| Native `host_links.rs` | `Voltius host` als Fallback-Dateiname, ausdrücklich unverändert |
| Tests/Fixtures | Pfade, Zertifikatsname, fremde Daten und interne Kennungen |
| Übrige README-/Doku-Inhalte | Historische Texte, Installationsbefehle und URLs; nur Titel beauftragt |
| Dieser Bericht | Dokumentation ursprünglicher Namen und Ausnahmen |

Weitere rohe Grep-Treffer: interne Funktions-/Typ-/Locale-Key-Namen,
Kommentare, Paket-/Bridge-Kennungen, Datenpfade und unveränderte URLs.

## Verifikation

- `npx --no-install tsc --noEmit`: bestanden.
- `npx --no-install vitest run --maxWorkers=2`: versucht, abgebrochen;
  Sammlung scheitert am absichtlich fehlenden `/logo.svg?react`.
- `npx --no-install vitest run src/i18n src/themes src/utils --maxWorkers=2`:
  69 Dateien, 674 Tests bestanden; einschließlich Locale-Parität,
  Pluralformen und bestehender Locale-Prüfungen.
- Vier gezielte Dateien für Import, Schlüsselkommentare, Sync-Anzeigen und
  Marketplace: 82 Tests bestanden.
- Zusätzliche Strukturprüfung aller 305 Locale-JSON-Dateien: Keys,
  Platzhalter, URLs und technische `voltius`-Strings unverändert.
- Zehn Android-String-Ressourcen: XML gültig, Ressourcennamen und Attribute
  unverändert; übrige geänderte XML-/Plist-Dateien ebenfalls parsebar.
- Gist-Plugin mit vorhandenem Vite neu gebaut; pnpm-Build-Einstieg scheiterte
  an Store-Zugriff und automatischer Installationsbestätigung. Ignorierte
  Build-Ausgaben sind kein Bestandteil des Commits.
- Native Rust-/Android-Builds und Geräte-Smoke-Test nicht ausgeführt.

Für die zusätzliche Komponentenprüfung wurde ausschließlich eine temporäre
Vitest-Konfiguration verwendet: `logo.svg.off` nach
`/tmp/introitus-test-logo.svg` kopiert, `/logo.svg?react` dorthin aufgelöst,
React aus den bestehenden Repo-Abhängigkeiten aufgelöst. Die isolierten
Vitest-Projekte erhalten dieselben Aliase. Kein Logo im Repo verändert.
Temporäre Konfiguration nach der Prüfung entfernt.

Erweiterter Teilumfang mit temporärer Logo-Auflösung:
`npx --no-install vitest run src/components src/i18n src/themes src/utils --maxWorkers=2 --config .introitus-vitest.config.ts`.
571 Dateien: 570 bestanden, eine mit bestehendem Snapshot-Fehler;
4.927 Tests bestanden, ein Test fehlgeschlagen (389,83 Sekunden).

Bekannte Bestandsabweichung: `sectionsDefault.test.tsx`, Test
„appearance renders as before at default values“. Der vorhandene Snapshot
enthält die bereits in HEAD definierte Theme-Karte `AMOLED Black` nicht.
Der isolierte Vergleich zeigt ausschließlich diese zusätzliche Karte;
Introitus-Anzeigenamen stimmen. Kein anderer Theme-Inhalt und kein
AMOLED-Snapshot im Rahmen der reinen Umbenennung ergänzt.
