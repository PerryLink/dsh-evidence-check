# dsh-evidence-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit dem `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales schreibgeschütztes Offline-Plugin
<!-- /automd:compat -->

## Überblick

`dsh-evidence-check` ist ein lokales, schreibgeschütztes Offline-Prüfplugin für DeepSeek Harness (DSH) für Anwälte und Prozessführungsteams. Es liest ein Beweisverzeichnis im JSON- oder YAML-Format (Fallkopf plus eine Zeile pro Beweismittel) und prüft mit 7 datengetriebenen Regeln (`EV-001` bis `EV-007`) Beweismittelbezeichnung/Beweistatsache, Quellenangabe, verfahrensabhängige Beweisform, Datumsfolge zwischen Beschaffung und Einreichung, Eindeutigkeit der Beweisnummern, Fall-/Parteikopf sowie verbliebene Vorlagen-Platzhalter.

![dsh-evidence-check Tool-Karte Screenshot](docs/assets/dsh-evidence-check-tool-card-2026-12-13.png)

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-evidence-check
```

Oder über den Git-Kanal installieren:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-evidence-check
```

### 2. Offline-Schnellprüfung ausführen

```bash
node samples/quickstart/run.mjs
```

Erwartete Zusammenfassung: `evidence_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Quickstart Screenshot](docs/assets/quickstart.png)

### 3. In einer DSH-Sitzung aufrufen

```text
Prüfe samples/quickstart/input/EV-001-unsafe.json mit evidence_check und nenne Anzahl sowie Schweregrad der Funde.
```

## Kernfunktionen

- **7 datengetriebene Regeln (`EV-001`–`EV-007`)**: Prüft Bezeichnung/Beweistatsache, Quellenangabe, konfigurierte Beweisformen (`EV-003`), Reihenfolge `obtainedAt <= submittedAt` (`EV-004`), eindeutige `exhibitNo`, Fallkopf und Platzhalter-Reste.
- **Zitier- & Schweregrad-Schutz**: Prüft beim Laden die Zitierintegrität und Schweregrad-Obergrenzen (`derived-from-principle` maximal `warn`, `institutional-configuration` maximal `info`).
- **Explizite `skipped`-Meldung**: `EV-003` hat ab Werk eine leere `values`-Liste und meldet sich bis zur Konfiguration explizit in `skipped[]`.
- **Erhalt der Originalspalten & Parser-Hinweise**: Unterstützt zweisprachige Spaltennamen und liefert `locator`, `found`, `expected`, `fix` sowie nicht-fatale `warnings`.

## Funktionsweise

![dsh-evidence-check Prüfablauf](docs/assets/dsh-evidence-check-flow-v5-light.svg)

1. Lädt das JSON/YAML-Beweisverzeichnis schreibgeschützt über `file` oder Inline-`material`.
2. Normalisiert Kopf- (3) und Beweisspalten (7) unter Beibehaltung der ursprünglichen Spaltennamen und Zeilennummern.
3. Wertet `EV-001`–`EV-007` aus, sammelt Abweichungen in `issues[]` und nicht konfigurierte Prüfungen in `skipped[]`.
4. Gibt `markdown`-Bericht, `reportJson` und `summary` zurück.

## Befehle, Tools & Oberfläche

Registriert 1 schreibgeschütztes Tool (`R0`) in DeepSeek Harness:

| Tool-Name | Berechtigungsstufe | Zweck |
| --- | --- | --- |
| `evidence_check` | `R0` (schreibgeschützt) | Liest lokale JSON/YAML-Beweisverzeichnisse und liefert zeilenweise Abweichungsberichte |

Vollständige Parameter und Regeldefinitionen siehe [docs/configuration.md](docs/configuration.md).

## Konfiguration

Wichtige Konfigurationsoptionen:

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | Pfad zum YAML-Regelpaket relativ zum Plugin-Stammverzeichnis |
| `disabledRules` | `string[]` | `[]` | Deaktivierte Regel-IDs (werden in `skipped` ausgewiesen) |
| `onlyRules` | `string[]` | `[]` | Positivliste auszuführender Regel-IDs (leer = alle) |
| `skipNotes` | `string` | `""` | Optionale Organisationsnotiz an jedem `skipped`-Grund |
| `timeoutMs` | `number` | `120000` | Kooperatives Timeout-Budget in Millisekunden |

Regelspezifische Parameter siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Schreibgeschützt & Offline**: Keine Dateimodifikation, kein Schreiben auf Platte, kein Netzwerkzugriff, kein externer LLM-Aufruf.
- **Keine gerichtliche Beweiswürdigung**: Bewertet weder Echtheit, Rechtmäßigkeit noch Beweiswert oder Zulässigkeit.
- **Keine Fristberechnung**: `EV-004` vergleicht lediglich `obtainedAt` und `submittedAt` innerhalb des Verzeichnisses.
- **Verfahrensspezifische Beweisformen**: Befüllen Sie `EV-003` `values` entsprechend dem Zivil-, Verwaltungs- oder Strafverfahren.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1` (Pure ESM)
- **Referenzgrundlage**: Bestimmungen des Obersten Volksgerichts zum Beweis im Zivilprozess (Justizielle Auslegung [2019] Nr. 19)

## Erweiterungen & fortgeschrittene Nutzung

- **Beweisformen konfigurieren**: `rules/evidence-check.yaml` kopieren, `values` unter `EV-003` eintragen und über `rulesFile` referenzieren.
- **Stapelprüfung**: Für viele Verzeichnisse empfiehlt sich der `ptc`-Tool-Modus.
- **Deinstallation**: `dsh plugin --profile <name> remove dsh-evidence-check`.

## FAQ

**1. Wird `EV-003` ohne konfigurierte Beweisformen stillschweigend bestanden?**  
Nein. Bei leerer `values`-Liste wird `EV-003` mit Begründung in `skipped[]` gemeldet.

**2. Prüft `EV-004` die Einhaltung gerichtlicher Beweisfristen?**  
Nein. Es wird ausschließlich `obtainedAt <= submittedAt` im Verzeichnis geprüft.

**3. Werden Daten hochgeladen oder extern gespeichert?**  
Nein. Sämtliche Prüfungen laufen lokal im Speicher ohne Netzwerkverbindung.

## Ökosystem & Interoperabilität

Teil der PerryLink-DSH-Familie und kombinierbar mit `dsh-pleading-draft`, `dsh-lawcite-adapter` und `dsh-protest-deadline`. Gesamtkatalog: [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Lizenziert unter [Apache-2.0](LICENSE).
