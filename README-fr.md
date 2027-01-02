# dsh-evidence-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-evidence-check` est un plugin de contrôle local, hors ligne et en lecture seule pour DeepSeek Harness (DSH), destiné aux avocats et équipes contentieuses. Il lit un bordereau de pièces au format JSON ou YAML (en-tête d'affaire + une ligne par pièce) et applique 7 règles déclaratives (`EV-001` à `EV-007`) vérifiant l'intitulé et le fait à prouver, la source, la catégorie de preuve selon la procédure, l'ordre chronologique obtention/dépôt, l'unicité des numéros de pièce, l'en-tête d'affaire et les marqueurs modèles résiduels.

![Capture de la carte d'outil dsh-evidence-check](docs/assets/dsh-evidence-check-tool-card-2026-12-13.png)

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-evidence-check
```

Ou depuis le canal Git :

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-evidence-check
```

### 2. Vérification hors ligne

```bash
node samples/quickstart/run.mjs
```

Résumé attendu : `evidence_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Capture quickstart](docs/assets/quickstart.png)

### 3. Appel dans une session DSH

```text
Exécute evidence_check sur samples/quickstart/input/EV-001-unsafe.json et indique le nombre et la gravité des anomalies.
```

## Fonctionnalités clés

- **7 règles déclaratives (`EV-001`–`EV-007`)** : contrôle des intitulés/faits à prouver, sources, typologie de preuve (`EV-003`), ordre `obtainedAt <= submittedAt` (`EV-004`), unicité d'`exhibitNo`, en-têtes d'affaire et placeholders résiduels.
- **Garde-fous de citations et gravités** : contrôle de l'intégrité des citations au chargement et plafonnement de gravité (`derived-from-principle` plafonné à `warn`, `institutional-configuration` à `info`).
- **Signalement explicite dans `skipped`** : `EV-003` est livré avec `values` vide et se déclare dans `skipped[]` tant qu'il n'est pas configuré.
- **Conservation des en-têtes d'origine** : accepte les colonnes bilingues et retourne `locator`, `found`, `expected`, `fix` ainsi que les `warnings` non bloquants.

## Fonctionnement

![Diagramme de flux dsh-evidence-check](docs/assets/dsh-evidence-check-flow-v5-light.svg)

1. Charge le bordereau JSON/YAML en lecture seule depuis `file` ou `material`.
2. Normalise les colonnes d'en-tête (3) et de pièces (7) tout en conservant les libellés et numéros de ligne d'origine.
3. Évalue `EV-001`–`EV-007`, place les écarts dans `issues[]` et les contrôles non configurés dans `skipped[]`.
4. Retourne `markdown`, `reportJson` et `summary`.

## Commandes, outils et interface

Le plugin enregistre 1 outil en lecture seule (`R0`) :

| Nom de l'outil | Niveau de permission | Rôle |
| --- | --- | --- |
| `evidence_check` | `R0` (lecture seule) | Lit un bordereau JSON/YAML local et produit un rapport d'écarts ligne par ligne |

Paramètres complets et définition des règles : [docs/configuration.md](docs/configuration.md).

## Configuration

Principales options de configuration :

| Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | Chemin du pack YAML relatif à la racine du plugin |
| `disabledRules` | `string[]` | `[]` | Identifiants de règles désactivées (signalées dans `skipped`) |
| `onlyRules` | `string[]` | `[]` | Liste d'autorisation des règles à exécuter (vide = toutes) |
| `skipNotes` | `string` | `""` | Note organisationnelle ajoutée à chaque motif `skipped` |
| `timeoutMs` | `number` | `120000` | Budget de délai coopératif en millisecondes |

Options par règle détaillées dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule et hors ligne** : aucune écriture disque, aucune modification des originaux, aucun accès réseau ni appel LLM.
- **Ne remplace pas l'appréciation judiciaire** : n'évalue ni l'authenticité, ni la légalité, ni la force probante des pièces.
- **Ne calcule pas les délais de dépôt** : `EV-004` compare uniquement `obtainedAt` et `submittedAt` dans le bordereau.
- **Catégories de preuve selon la procédure** : renseignez `values` dans `EV-003` selon la procédure civile, administrative ou pénale.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (Pure ESM)
- **Base de référence** : Dispositions de la Cour populaire suprême sur la preuve en procédure civile (Interprétation judiciaire [2019] n° 19)

## Extensions et usage avancé

- **Configurer les types de preuve** : copiez `rules/evidence-check.yaml`, remplissez `values` sous `EV-003` et référencez-le via `rulesFile`.
- **Contrôles par lots** : privilégiez le mode outil `ptc` pour amortir le coût de schéma.
- **Désinstallation** : `dsh plugin --profile <name> remove dsh-evidence-check`.

## FAQ

**1. `EV-003` passe-t-elle silencieusement si la liste des types de preuve est vide ?**  
Non. Elle est consignée dans `skipped[]` avec le motif correspondant.

**2. `EV-004` vérifie-t-elle le respect du délai fixé par le tribunal ?**  
Non. Elle compare uniquement `obtainedAt` et `submittedAt` au sein du bordereau.

**3. Les données du bordereau sont-elles envoyées ou stockées à l'extérieur ?**  
Non. Tout s'exécute localement en mémoire sans réseau.

## Écosystème et interopérabilité

Fait partie de la famille PerryLink DSH et se combine avec `dsh-pleading-draft`, `dsh-lawcite-adapter` et `dsh-protest-deadline`. Catalogue complet : [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Publié sous licence [Apache-2.0](LICENSE).
