# dsh-evidence-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible con el modo PTC predeterminado `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,706** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-evidence-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-evidence-check` es un plugin verificador local y de solo lectura para DeepSeek Harness (DSH) dirigido a abogados y equipos de soporte de litigios. Lee un índice de pruebas en JSON o YAML (encabezado del caso más una fila por prueba) y ejecuta 7 reglas basadas en datos (`EV-001` a `EV-007`) que comprueban nombres de pruebas/hechos a probar, fuentes, formas de prueba según procedimiento, orden de fechas entre obtención y presentación, unicidad de números de prueba, encabezados de caso/partes y marcadores de posición residuales.

![Captura de tarjeta de herramienta dsh-evidence-check](docs/assets/dsh-evidence-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el plugin

```bash
dsh plugin --profile <name> add dsh-evidence-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/EV-001-unsafe.json`)*


O instalar desde el canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-evidence-check
```

### 2. Ejecutar la comprobación rápida sin conexión

Ejecuta el ejemplo incluido (`samples/quickstart/input/EV-001-unsafe.json`) sin conexión:

```bash
node samples/quickstart/run.mjs
```

Salida resumida esperada: `evidence_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Captura de ejecución rápida](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pide a DeepSeek Harness que ejecute `evidence_check` en tu índice de pruebas:

```text
Run evidence_check on samples/quickstart/input/EV-001-unsafe.json.
```

## Capacidades principales

- **7 reglas basadas en datos (`EV-001`–`EV-007`)**: comprueba presencia de nombre/afirmación de la prueba, atribución de fuente, taxonomía configurada de formas de prueba (`EV-003`), orden `obtainedAt <= submittedAt` (`EV-004`), `exhibitNo` único, encabezados de número de caso/partes y marcadores de posición en afirmaciones.
- **Guardas de citas y severidad**: aplica comprobaciones de citas al cargar y topes de severidad (`derived-from-principle` limitado a `warn`; `institutional-configuration` limitado a `info`).
- **Reporte explícito de omisiones**: `EV-003` viene con `values` vacío (porque los procedimientos civil, administrativo y penal definen distintas categorías de prueba) y se reporta en `skipped[]` hasta ser configurado.
- **Preservación de encabezados y advertencias del analizador**: empareja encabezados bilingües y emite hallazgos localizados junto con `warnings` no fatales.

## Cómo funciona

![Diagrama de flujo de trabajo dsh-evidence-check](docs/assets/dsh-evidence-check-flow-v5-light.svg)

1. Lee el índice de pruebas JSON o YAML desde `file` o `material` en línea sin modificar archivos fuente.
2. Normaliza columnas del encabezado y de las filas de pruebas en campos canónicos conservando los nombres originales.
3. Evalúa `EV-001`–`EV-007`, enviando hallazgos a `issues[]` y comprobaciones sin configurar o no ejecutables a `skipped[]`.
4. Devuelve un informe estructurado `markdown`, `reportJson` y conteos `summary`.

## Comandos, herramientas e interfaz

El plugin registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Nombre de herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `evidence_check` | `R0` (solo lectura) | Lee un índice local JSON/YAML de pruebas y devuelve discrepancias por fila y conteos resumidos |

Para parámetros completos de la herramienta, mapeo de campos y opciones de reglas, consulta [docs/configuration.md](docs/configuration.md).

## Configuración

A continuación se resumen las opciones principales de configuración del plugin:

| Opción | Tipo | Valor predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del plugin |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (listados en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de IDs de reglas a ejecutar; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo de espera cooperativo en milisegundos |

Consulta [docs/configuration.md](docs/configuration.md) para opciones a nivel de regla (`values`, `field`/`notAfterField`, `terms`).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: lee únicamente índices JSON/YAML proporcionados; nunca modifica originales, escribe en disco, accede a la red ni llama modelos externos.
- **No es una valoración jurídica de admisibilidad**: no juzga autenticidad, legalidad, pertinencia, fuerza probatoria ni si un tribunal debe admitir o excluir una prueba.
- **No calcula plazos judiciales**: `EV-004` solo comprueba que `obtainedAt` no sea posterior a `submittedAt` (se permite el mismo día); los plazos judiciales de presentación quedan fuera de alcance.
- **Formas de prueba según procedimiento**: configura `values` de `EV-003` según el procedimiento civil, administrativo o penal aplicable antes de activar esa comprobación.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (ESM puro)
- **Base de referencia**: *Provisions of the Supreme People's Court on Evidence in Civil Procedures* (Judicial Interpretation [2019] No. 19)

## Extensiones y uso avanzado

- **Configurar formas de prueba**: copia `rules/evidence-check.yaml`, completa `values` en `EV-003` y apunta `rulesFile` a tu archivo YAML personalizado.
- **Comprobaciones por lotes en directorios**: prefiere el modo de herramienta `ptc` al revisar directorios grandes de índices para amortizar el esquema.
- **Desinstalar**: ejecuta `dsh plugin --profile <name> remove dsh-evidence-check` o elimina la entrada de tu parche de perfil.

## Preguntas frecuentes

**1. ¿`EV-003` pasa en silencio si no he configurado las formas de prueba?**  
No. Con `values` vacío, `EV-003` se reporta en `skipped[]` con motivo en lugar de pasar en silencio.

**2. ¿Puede `EV-004` verificar si una prueba se presentó antes del plazo judicial?**  
No. `EV-004` solo compara `obtainedAt` con `submittedAt` dentro del índice y no calcula plazos ni prórrogas judiciales.

**3. ¿Se suben o almacenan externamente los índices de pruebas?**  
No. Todo el análisis y evaluación de reglas se ejecuta localmente en memoria sin acceso a red.

## Ecosistema e interoperabilidad

Este plugin pertenece a la familia PerryLink DSH y combina naturalmente con `dsh-pleading-draft`, `dsh-lawcite-adapter` y `dsh-protest-deadline`. Explora el catálogo completo de 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Licenciado bajo la Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
