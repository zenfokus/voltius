# Android Schritt 7: Termignon

Stand: Etappe 1/1 Terma · nächster Schritt: Android-Build und
Geräteprüfung durch Nutzer · 2026-12-24

## Name und Logo

Sichtbarer App-Name: **Termignon**. Ersetzt Terminion und Introitus in
Fenstertiteln, Android-Strings einschließlich Benachrichtigungen und
Verwaltungsbeschreibungen, allen zwölf Locale-Ordnern, Theme-Anzeigenamen,
Plugins, CLI-Ausgaben, Exportbeschriftungen und aktuellen Einstiegsdokumenten.
Tschechische Fälle bleiben erhalten (Termignonu); russische Texte verwenden
den lateinischen Markennamen unverändert. Portugiesische Artikel bleiben
bestehen; türkischer Dativ lautet `Termignon'a`, Lokativ `Termignon'da`.

Gemeinsame Vorlage für App und Favicon: `src/assets/termignon-logo.svg`,
übernommen aus `docs/redesign/termignon-logo.svg`. Berg mit Terminalfenster,
Verlauf `#57c7d8` → `#3b82f6`, transparent außerhalb der Marke. Import über
`@/assets/termignon-logo.svg?react`; kein Root-`logo.svg` erforderlich.

Android: adaptive Icons für regulären und runden Launcher, alle fünf Dichten,
Foreground innerhalb des zentralen 66-dp-Kreises auf 108-dp-Canvas,
Background `#0b1220`. Monochrome Variante mit transparentem Terminalfenster
für Androids eingefärbte Icons. Desktop-PNGs einschließlich Windows-Kacheln,
ICO und PNG-basiertes ICNS aus derselben Vorlage erzeugt.

## Alltag

Icons regenerieren (Repo-Root, Python 3, Chromium und ImageMagick):

```bash
python3 scripts/generate-termignon-icons.py
```

Bei anderem Chromium-Pfad `CHROMIUM=/pfad/zu/chromium` voranstellen.
ImageMagicks SVG-Renderer stellt den Verlauf hier fehlerhaft dar; Chromium
rendert deshalb die SVG, ImageMagick skaliert und verpackt die Rasterbilder.

Gist-Bundle aus den Quellen regenerieren, ohne pnpm-Abhängigkeitsinstallation
(generierte Dateien bleiben gemäß `.gitignore` unversioniert):

```bash
VOLTIUS_PLUGIN_ID=gist-sync npx --no-install vite build --config vite.plugins.config.ts
cp src/plugins/gist-sync/manifest.json src-tauri/resources/plugins/gist-sync/manifest.json
```

Android-Build und Geräteprüfung erfolgen durch den Nutzer. Prüfen: Launcher
(normal, rund, eingefärbt), Splash/Onboarding, Theme-Auswahl, App-Titel und
Sitzungsbenachrichtigung; auch türkische und tschechische Sprache.

## Unveränderte Kompatibilitätsnamen

- Paket-/App-IDs (`com.voltius.app`, MSIX/Flatpak/winget), ausführbare Dateien,
  Installations- und Datenpfade, Registry-/Keychain-Schlüssel, Krypto-Labels,
  Storage-/i18n-Schlüssel, JNI-/JavaScript-Bridges, Klassen-/API-Bezeichner.
- Deep Links (`voltius://`), Domains, GitHub-Organisation/Repository,
  Social-Media-Handles, Download-Dateinamen und historische Testpfade.
- Theme-IDs `voltius`/`voltius-light`, CSS-Variablen, Protokoll-/Exportmarker.
  Insbesondere `Voltius SQL dump`: Restore erkennt daran Dump-Metadaten.
- Gist-Beschreibung `Voltius Sync — do not edit manually`: bestehender
  Suchmarker für die Wiederverknüpfung vorhandener Gists; kein UI-App-Titel.
- Bundle-Publisher `Voltius`: bestehende Hersteller-/Installationsidentität;
  Copyright-Zuordnung bleibt bestehen. Zertifikatsfixtures unverändert.
- Historische Dokumente unter `docs/redesign/` und sonstige historische
  Entwicklungs-/Releaseaufzeichnungen unverändert. iOS-Rastericons außerhalb
  des angeforderten Android-/Desktop-Iconumfangs unverändert.

## Prüfung

TypeScript: `npx --no-install tsc --noEmit` erfolgreich.
Frontend: `npx --no-install vite build` erfolgreich, ohne Root-`logo.svg`.
Rustfmt: `.githooks/pre-push` mit Docker-Fallback erfolgreich.
Geänderte XML-/JSON-Dateien syntaktisch geprüft, Icons visuell geprüft,
PNG-Hintergrund exakt `#0b1220`; ICO und ICNS als Container erkannt.

Vitest-Gesamtlauf `npx --no-install vitest run --maxWorkers=2`:
1.389 von 1.392 Testdateien erfolgreich; drei Dateien gezielt nachgeprüft:

```bash
pnpm_config_verify_deps_before_run=false npx --no-install vitest run tests/pluginBundleBuild.test.ts tests/pluginCatalogPublish.test.ts --maxWorkers=1
npx --no-install vitest run src/lib/database/monitorModel.test.ts
```

Nachtests: 33 Plugin-Tests und 20 Monitor-Tests erfolgreich, somit alle
1.392 Dateien / 13.428 Tests über Gesamtlauf plus Nachtests bestanden.
Plugin-Buildtests benötigen hier deaktivierte pnpm-Auto-Installation und
serielle Builds wegen Vites Projektsperre. Monitor-Fixture samt Suchfilter
auf Termignon angepasst. Snapshots enthalten ausschließlich Namensänderungen.

Abschließendes `git grep` nach `Introitus|Terminion` in aktuellen sichtbaren
Quellen ohne Treffer. Verbleibende `Voltius`-Treffer entsprechen obigen
Kompatibilitätsausnahmen, technischen Bezeichnern oder Quellkommentaren.
Generierte Android-Buildassets aus älteren Builds sind keine Quellvorlagen;
sie werden beim nächsten Android-Build neu erzeugt. Kein Android-Build.

## Terma

Sichtbarer App-Name seit 2026-12-24: **Terma**, helles Theme **Terma Light**.
Aktuelle Oberflächen, Locales, Android-Strings, Plugins, Tests und
Einstiegsdokumente verwenden diesen Namen. Alle oben dokumentierten
Kompatibilitätsausnahmen bleiben bestehen; historische Abschnitte behalten
ihren damaligen Stand. Logo und Icons bleiben unverändert.

Logoquelle jetzt `src/assets/terma-logo.svg`, Generator jetzt
`scripts/generate-terma-icons.py`; Regeneration bei Bedarf mit
`python3 scripts/generate-terma-icons.py`. Gist-Bundle wie unter Alltag.

Türkisch: `Terma'ya`, `Terma'yı`, `Terma'nın`, `Terma'da`. Tschechische
flektierte Kontexte verwenden `aplikace Terma` bzw. `v aplikaci Terma`.
Russisch bleibt der lateinische Markenname unverändert; portugiesische
Artikel beziehen sich weiterhin auf die Anwendung (z. B. `do Terma`).
Android-Build und Geräteprüfung erfolgen durch den Nutzer.

Prüfung Terma: `npx --no-install tsc --noEmit`, JSON-/XML-Syntax und
`git diff --check` erfolgreich. Logoquelle bytegleich umbenannt; Icons
unverändert. Snapshots enthalten ausschließlich den Namenswechsel.
Gist-Bundle neu erzeugt; Bundle und Ressourcenmanifest bleiben unversioniert.

Vitest: Sandbox-Lauf hing; freigegebener Gesamtlauf mit `--maxWorkers=2`
lieferte 1.390 erfolgreiche Dateien. Zwei Plugin-Buildtests kollidierten
an Vites Projektsperre. Serieller Nachlauf beider Dateien mit deaktivierter
pnpm-Auto-Installation (Befehl unter Prüfung) bestand alle 33 Tests. Damit
1.392 Dateien erfolgreich über Gesamt- und Nachlauf; 14 Tests übersprungen.

Abschließende Suche nach `Termignon|Terminion|Introitus` in aktuellen
versionierten Quellen ohne Treffer. Reste ausschließlich in historischen
Dokumenten unter `docs/redesign/`; lokale unversionierte Designentwürfe
bleiben unberührt. Kein Android-Build.
