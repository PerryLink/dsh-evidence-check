# dsh-evidence-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-evidence-check`는 변호사 및 소송 지원팀을 위한 오프라인 읽기 전용 DeepSeek Harness(DSH) 점검 플러그인입니다. JSON 또는 YAML 형식의 증거 목록(사건 헤더 + 증거별 행)을 읽어 번들 규칙 팩 `rules/evidence-check.yaml`(`EV-001`–`EV-007`)에 따라 증거명·입증취지 누락, 출처 표기, 절차별 증거 형태, 취득일과 제출일 선후 관계, 증거 번호 중복, 사건번호·제출당사자 헤더 및 템플릿 플레이스홀더 잔존 여부를 행과 열 단위로 점검합니다.

![dsh-evidence-check 도구 카드 스크린샷](docs/assets/dsh-evidence-check-tool-card-2026-12-13.png)

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-evidence-check
```

또는 Git 채널에서 설치:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-evidence-check
```

### 2. 오프라인 빠른 검증

```bash
node samples/quickstart/run.mjs
```

예상 요약 출력: `evidence_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![빠른 시작 실행 스크린샷](docs/assets/quickstart.png)

### 3. DSH 세션에서 호출

```text
samples/quickstart/input/EV-001-unsafe.json 증거 목록을 evidence_check로 점검하고 발견된 문제 수와 심각도를 알려 주세요.
```

## 핵심 기능

- **데이터 기반 7개 규칙(`EV-001`–`EV-007`)**: 증거명·입증취지 필수 여부, 출처 표기, 절차별 증거 형태(`EV-003`), `obtainedAt <= submittedAt` 날짜 순서(`EV-004`), `exhibitNo` 고유성, 사건 헤더, 플레이스홀더 잔존을 점검합니다.
- **인용 및 심각도 가드**: 로드 시 인용 무결성과 심각도 상한(`derived-from-principle`은 `warn`, `institutional-configuration`은 `info`)을 검증합니다.
- **미구성 규칙의 명시적 `skipped` 보고**: `EV-003`은 기본 `values`가 비어 있으며 설정 전까지 조용히 통과하지 않고 `skipped[]`에 기록됩니다.
- **원본 열 이름 보존 및 파서 경고**: 한/영 열 이름 매칭을 지원하며 `locator`, `found`, `expected`, `fix`와 비치명적 `warnings`를 제공합니다.

## 작동 방식

![dsh-evidence-check 검증 흐름도](docs/assets/dsh-evidence-check-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material`에서 JSON/YAML 증거 목록을 읽기 전용으로 로드합니다.
2. 원본 열 이름과 행 번호를 유지하면서 헤더 3열과 증거 행 7열을 정규화합니다.
3. `EV-001`–`EV-007`을 평가해 발견 사항은 `issues[]`, 미구성·미실행 검사는 `skipped[]`에 기록합니다.
4. `markdown` 보고서, `reportJson`, `summary`를 반환합니다.

## 명령, 도구 및 UI

DeepSeek Harness에 읽기 전용(`R0`) 도구 1개를 등록합니다:

| 도구 이름 | 권한 수준 | 역할 |
| --- | --- | --- |
| `evidence_check` | `R0` (읽기 전용) | 로컬 JSON/YAML 증거 목록을 읽어 행 단위 차이 보고서와 요약 집계 반환 |

전체 매개변수와 규칙 정의는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 구성

주요 플러그인 구성 옵션:

| 옵션 | 유형 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | 패키지 루트 기준 YAML 규칙 팩 경로 |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(`skipped`에 기록) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비어 있으면 전체 실행) |
| `skipNotes` | `string` | `""` | 각 `skipped` 사유에 덧붙이는 기관 메모 |
| `timeoutMs` | `number` | `120000` | 협력적 타임아웃 예산(밀리초) |

규칙별 세부 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한

- **완전 읽기 전용 및 오프라인**: 원본 수정, 디스크 쓰기, 네트워크 접근, 외부 모델 호출이 없습니다.
- **법정 증거능력 판단 제외**: 증거의 진정성·적법성·관련성이나 채택 여부를 판단하지 않습니다.
- **입증기한 계산 제외**: `EV-004`는 목록 내 `obtainedAt`과 `submittedAt`의 선후만 비교합니다.
- **절차별 증거 형태 구성 필요**: 민사·행정·형사 절차에 맞춰 `EV-003`의 `values`를 설정해야 합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1` (Pure ESM)
- **참조 기준**: 최고인민법원 민사소송 증거 규정(법석〔2019〕19호)

## 확장 및 고급 사용

- **증거 형태 목록 구성**: `rules/evidence-check.yaml`을 복사해 `EV-003` `values`를 채우고 `rulesFile`로 지정하세요.
- **배치 점검**: 다수 목록을 연속 검사할 때는 `ptc` 도구 모드를 권장합니다.
- **제거**: `dsh plugin --profile <name> remove dsh-evidence-check`를 실행하세요.

## FAQ

**1. `EV-003` 증거 형태 목록을 설정하지 않으면 조용히 통과하나요?**  
아니요. `values`가 비어 있으면 사유와 함께 `skipped[]`에 보고됩니다.

**2. `EV-004`가 법원 지정 입증기한 준수 여부를 판단하나요?**  
아니요. 목록 내 `obtainedAt`이 `submittedAt`보다 늦지 않은지만 확인합니다.

**3. 증거 목록 데이터가 외부로 전송되거나 저장되나요?**  
아니요. 모든 파싱과 규칙 평가는 로컬 메모리에서 수행됩니다.

## 생태계 및 상호 운용성

PerryLink DSH 플러그인 제품군으로 `dsh-pleading-draft`, `dsh-lawcite-adapter`, `dsh-protest-deadline`과 함께 활용할 수 있습니다. 전체 카탈로그는 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 실행합니다. [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
