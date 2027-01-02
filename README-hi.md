# dsh-evidence-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन स्थानीय रीड-ओनली प्लगइन
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,706** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-evidence-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-evidence-check` वकीलों और मुकदमेबाज़ी सहायता टीमों के लिए एक ऑफ़लाइन, रीड-ओनली DeepSeek Harness (DSH) चेकिंग प्लगइन है। यह JSON या YAML साक्ष्य अनुसूची (मामला हेडर और प्रति प्रदर्श एक पंक्ति) पढ़ता है और 7 डेटा-संचालित नियम (`EV-001` से `EV-007`) चलाता है—प्रदर्श नाम/सिद्ध करने योग्य तथ्य, साक्ष्य स्रोत, प्रक्रिया-विशिष्ट साक्ष्य रूप, प्राप्ति बनाम प्रस्तुति तिथि क्रम, अद्वितीय प्रदर्श संख्या, मामला/पक्ष हेडर और शेष टेम्पलेट प्लेसहोल्डर।

![dsh-evidence-check टूल कार्ड स्क्रीनशॉट](docs/assets/dsh-evidence-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-evidence-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/EV-001-unsafe.json`)*


या Git चैनल से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-evidence-check
```

### 2. ऑफ़लाइन क्विकस्टार्ट जांच चलाएं

बंडल किया गया उदाहरण (`samples/quickstart/input/EV-001-unsafe.json`) ऑफ़लाइन चलाएं:

```bash
node samples/quickstart/run.mjs
```

अपेक्षित सारांश आउटपुट: `evidence_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`)।

![क्विकस्टार्ट रन स्क्रीनशॉट](docs/assets/quickstart.png)

### 3. DSH सत्र के भीतर चलाएं

DeepSeek Harness से अपनी साक्ष्य अनुसूची पर `evidence_check` चलाने के लिए कहें:

```text
Run evidence_check on samples/quickstart/input/EV-001-unsafe.json.
```

## मुख्य क्षमताएं

- **7 डेटा-संचालित साक्ष्य अनुसूची नियम (`EV-001`–`EV-007`)**: प्रदर्श नाम/दावा उपस्थिति, स्रोत श्रेय, कॉन्फ़िगर साक्ष्य-रूप वर्गीकरण (`EV-003`), `obtainedAt <= submittedAt` क्रम (`EV-004`), अद्वितीय `exhibitNo`, मामला-संख्या/पक्ष हेडर घोषणाएं और दावों में प्लेसहोल्डर टोकन की जांच करता है।
- **उद्धरण और गंभीरता गार्ड**: लोड समय पर उद्धरण जांच और गंभीरता सीमा (`derived-from-principle` अधिकतम `warn`; `institutional-configuration` अधिकतम `info`) लागू करता है।
- **स्पष्ट स्किप रिपोर्टिंग**: `EV-003` खाली `values` सूची के साथ आता है (क्योंकि दीवानी, प्रशासनिक और आपराधिक प्रक्रियाओं में साक्ष्य श्रेणियां भिन्न होती हैं) और कॉन्फ़िगर होने तक `skipped[]` में रिपोर्ट करता है।
- **मूल हेडर संरक्षण और पार्सर चेतावनियां**: द्विभाषी हेडर का मिलान करता है और गैर-घातक पार्सर `warnings` के साथ स्थान-सहित निष्कर्ष देता है।

## कार्यप्रणाली

![dsh-evidence-check वर्कफ़्लो आरेख](docs/assets/dsh-evidence-check-flow-v5-light.svg)

1. स्रोत फ़ाइलों को बदले बिना `file` या इनलाइन `material` से JSON या YAML साक्ष्य अनुसूची पढ़ता है।
2. मूल स्तंभ लेबल बनाए रखते हुए हेडर और प्रदर्श-पंक्ति स्तंभों को मानक फ़ील्ड में सामान्यीकृत करता है।
3. `EV-001`–`EV-007` का मूल्यांकन करता है, निष्कर्षों को `issues[]` में और अनकॉन्फ़िगर या अनिष्पादनीय जांचों को `skipped[]` में भेजता है।
4. संरचित `markdown` रिपोर्ट, `reportJson` और `summary` गणना लौटाता है।

## कमांड, टूल और UI

यह प्लगइन DeepSeek Harness में 1 रीड-ओनली (`R0`) टूल पंजीकृत करता है:

| टूल नाम | अनुमति स्तर | उद्देश्य |
| --- | --- | --- |
| `evidence_check` | `R0` (रीड-ओनली) | स्थानीय JSON/YAML साक्ष्य अनुसूची पढ़ता है और पंक्ति-स्तरीय विसंगति निष्कर्ष व सारांश गणना लौटाता है |

पूर्ण टूल पैरामीटर, फ़ील्ड मैपिंग और नियम विकल्पों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

मुख्य प्लगइन कॉन्फ़िगरेशन विकल्प नीचे संक्षेपित हैं:

| विकल्प | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | प्लगइन रूट के सापेक्ष YAML नियम पैक का पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम करने हेतु नियम ID (`skipped` में सूचीबद्ध) |
| `onlyRules` | `string[]` | `[]` | चलाने हेतु नियम ID की अनुमति सूची; खाली होने पर सभी नियम चलते हैं |
| `skipNotes` | `string` | `""` | प्रत्येक `skipped` कारण में जोड़ा जाने वाला वैकल्पिक नोट |
| `timeoutMs` | `number` | `120000` | मिलीसेकंड में सहयोगी टाइमआउट बजट |

नियम-स्तरीय विकल्पों (`values`, `field`/`notAfterField`, `terms`) के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **रीड-ओनली और ऑफ़लाइन**: केवल दी गई JSON/YAML अनुसूची पढ़ता है; कभी मूल फ़ाइलें नहीं बदलता, डिस्क पर नहीं लिखता, नेटवर्क उपयोग नहीं करता और बाहरी मॉडल नहीं चलाता।
- **विधिक स्वीकार्यता मूल्यांकन नहीं**: प्रामाणिकता, वैधता, प्रासंगिकता, साक्ष्य भार या न्यायालय द्वारा प्रदर्श की स्वीकृति/अस्वीकृति का निर्णय नहीं करता।
- **दाखिल करने की समय-सीमा की गणना नहीं करता**: `EV-004` केवल जांचता है कि `obtainedAt`, `submittedAt` के बाद न हो (समान दिन अनुमत); न्यायालय द्वारा तय समय-सीमाएं दायरे से बाहर हैं।
- **प्रक्रिया-विशिष्ट साक्ष्य रूप**: रूप जांच सक्षम करने से पहले लागू दीवानी, प्रशासनिक या आपराधिक प्रक्रिया के अनुसार `EV-003` के `values` कॉन्फ़िगर करें।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (शुद्ध ESM)
- **संदर्भ आधार**: *Provisions of the Supreme People's Court on Evidence in Civil Procedures* (Judicial Interpretation [2019] No. 19)

## एक्सटेंशन और उन्नत उपयोग

- **साक्ष्य रूप कॉन्फ़िगर करें**: `rules/evidence-check.yaml` की प्रतिलिपि बनाएं, `EV-003` के अंतर्गत `values` भरें और `rulesFile` को अपनी कस्टम YAML फ़ाइल की ओर इंगित करें।
- **बैच निर्देशिका जांच**: बड़ी अनुसूची निर्देशिकाओं की जांच करते समय स्कीमा ओवरहेड कम करने हेतु `ptc` टूल मोड को प्राथमिकता दें।
- **अनइंस्टॉल**: `dsh plugin --profile <name> remove dsh-evidence-check` चलाएं या प्रोफ़ाइल पैच से प्रविष्टि हटाएं।

## सामान्य प्रश्न (FAQ)

**1. यदि मैंने साक्ष्य रूप कॉन्फ़िगर नहीं किए हैं तो क्या `EV-003` चुपचाप पास हो जाता है?**  
नहीं। खाली `values` सूची के साथ `EV-003` चुपचाप पास होने के बजाय कारण सहित `skipped[]` में रिपोर्ट करता है।

**2. क्या `EV-004` सत्यापित कर सकता है कि साक्ष्य न्यायालय की समय-सीमा से पहले जमा हुआ?**  
नहीं। `EV-004` केवल अनुसूची के भीतर `obtainedAt` की तुलना `submittedAt` से करता है और न्यायालय की समय-सीमा या विस्तार की गणना नहीं करता।

**3. क्या साक्ष्य अनुसूचियां बाहरी रूप से अपलोड या संग्रहीत की जाती हैं?**  
नहीं। सभी पार्सिंग और नियम मूल्यांकन बिना नेटवर्क एक्सेस के स्थानीय मेमोरी में चलते हैं।

## इकोसिस्टम और अंतरसंचालनीयता

यह प्लगइन PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-pleading-draft`, `dsh-lawcite-adapter`, तथा `dsh-protest-deadline` के साथ सहजता से काम करता है। सभी 99 प्लगइन की सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

### स्थानीय विकास और सत्यापन

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` क्रमशः `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, और `check:lockfile` चलाता है।

### लाइसेंस

[Apache-2.0](LICENSE) लाइसेंस के अंतर्गत उपलब्ध।

<!-- automd:footer -->
