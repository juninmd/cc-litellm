<p align="center">
  <img src="../assets/banner.svg" alt="cc-litellm: Claude Code के अंदर आपकी LiteLLM key, budget और fallbacks" width="100%">
</p>

<p align="center">
  <a href="#install"><img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-d97757?style=for-the-badge"></a>
  <img alt="LiteLLM v1.114.2 tested" src="https://img.shields.io/badge/LiteLLM-v1.114.2%20tested-6366f1?style=for-the-badge">
  <img alt="Claude Code 2.1.289" src="https://img.shields.io/badge/Claude%20Code-2.1.289%20tested-0ea5e9?style=for-the-badge">
  <img alt="CI" src="https://img.shields.io/github/actions/workflow/status/juninmd/cc-litellm/ci.yml?branch=main&style=for-the-badge&label=CI">
  <img alt="License: MIT" src="https://img.shields.io/github/license/juninmd/cc-litellm?style=for-the-badge&color=22c55e">
  <img alt="संस्करण 0.15.0" src="https://img.shields.io/github/v/release/juninmd/cc-litellm?style=for-the-badge&label=version&color=f472b6"> <!-- x-release-please-version -->
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.pt-BR.md">Português</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.tr.md">Türkçe</a> ·
  <b>हिन्दी</b>
</p>

> यह [अंग्रेज़ी README](../../README.md) का हिन्दी अनुवाद है। दोनों में कोई अंतर हो तो अंग्रेज़ी संस्करण ही संदर्भ (reference) माना जाए।

# cc-litellm

यह उन लोगों के लिए एक [Claude Code](https://code.claude.com) plugin है जो अपने models तक **[LiteLLM](https://docs.litellm.ai) proxy** के ज़रिए पहुँचते हैं। यह दिखाता है कि Claude Code जिस **virtual key** का इस्तेमाल कर रहा है, उसके बारे में proxy क्या जानता है (budget, spend, limits, expiry, models, 30-day usage), और admins को terminal छोड़े बिना **keys बनाने और edit करने, किसी को extra budget देने, किसी key को block करने और router की fallback chains पढ़ने** की सुविधा देता है।

यह repository एक plugin marketplace (`cc-litellm`) है, जिसमें एक ही plugin है: [`litellm-key`](../../plugins/litellm-key)।

<p align="center">
  <img src="../evidence/pane.png" alt="असली LiteLLM proxy के साथ, conversation के बगल में /litellm pane" width="92%">
</p>

## आपको क्या मिलता है

| | | |
| --- | --- | --- |
| 👀 **निगरानी** | **Status line** prompt के नीचे, हमेशा दिखती है | `⚠ litellm-key: 86% of budget · $30.00 of $35.00 · resets in 27d (30d)` |
| | **`/litellm` pane** | key, team, user और **team-member** budgets के meters, user का **role**, limits, expiry, models, 7-day sparkline, हफ़्ते के **top models** और **runway** forecast; अपने आप refresh होता है |
| | **Pane tabs** | **Usage** (spend, requests या tokens प्रति दिन bars में, 7, 14 या 30 दिनों के लिए, चुनने के लिए एक दिन, हर model कैसे बदला), **Models** (हर एक ने कितना खर्च किया, एक filter, एक sort), **Details** (key के fields, LiteLLM का version और database, latency) |
| | **Guidance** | **Allowance** (reset तक टिकने के लिए रोज़ कितना खर्च करें), **Headroom** (cap में और कितने requests समाते हैं), **Today** सामान्य दिन के मुक़ाबले, **Session** (इस Claude Code session ने कितना खर्च किया, और किस रफ़्तार से) |
| | **Toasts** | 80% (configurable), 95% और 100% पर; key की expiry नज़दीक होने पर; key के blocked या expired होने पर; आज का spend आपके **daily alert** से ऊपर जाने पर। हर budget window में सिर्फ़ एक बार, अलग-अलग sessions में भी |
| | **Over-budget banner** | prompt के ऊपर एक लाल band जो **जब तक कोई budget पूरी तरह खर्च हो चुका है तब तक बना रहता है** (key, user, team, window या model) और numbers सामान्य होने पर ही हटता है |
| 📊 **रिपोर्ट** | **`/litellm pace`**, `usage`, `compare`, `day`, `status` | budget किस ओर जा रहा है, दिन और models tables में, पिछले दिनों के मुक़ाबले क्या बदला, model के हिसाब से एक दिन |
| | **`/litellm check`** | `OK`, `WARNING`, `CRITICAL` या `UNKNOWN` **और `claude -p` run का exit code** (0 से 3), scripts और monitoring के लिए |
| | **`/litellm json`** / `csv` | सब कुछ JSON में, दिन CSV में; **`copy`** किसी भी report को clipboard पर रखता है, **`share`** उसे Claude को सौंपता है ताकि आप उसके बारे में पूछ सकें |
| 🛠️ **प्रबंधन** *(admin)* | **`/litellm key new`** | virtual key बनाएँ; secret आपके **clipboard** में जाता है, **transcript में कभी नहीं** |
| | **`/litellm grant`** | किसी key, user, team या organization के लिए extra budget, preview और confirmation के साथ |
| | **`/litellm key set`** / `reset-spend` | key के models, limits, expiry या alias बदलें; उसका spend counter शून्य करें |
| | **`/litellm key block`** / `unblock` | एक ही line में key को रोकें (या वापस चालू करें) |
| | **`/litellm org`** | किसी organization का budget, जिसे virtual key नहीं पढ़ सकती |
| | **`/litellm keys`** | keys की list: आपकी अपनी, किसी user की, किसी team की, या सभी |
| | **`/litellm fallbacks`** | router की fallback chains (`cloud/auto → cloud/auto-long → …`), साथ में context-window fallbacks |

हर बदलाव पहले **preview** दिखाता है, Claude Code के **native dialog** में पूछता है, apply करता है, और फिर proxy से **नतीजा वापस पढ़ता है**।

<a id="install"></a>

## Install करें

Recent Claude Code चाहिए: plugin function hooks (एक early-access API) इस्तेमाल करता है, 2.1.289 पर tested।

```text
/plugin marketplace add juninmd/cc-litellm
/plugin install litellm-key@cc-litellm
```

Install किए बिना clone से आज़माएँ: `claude --plugin-dir ./plugins/litellm-key`।

अगर Claude Code पहले से LiteLLM से बात कर रहा है, तो **कुछ configure करने की ज़रूरत नहीं**: plugin वही URL और key पढ़ता है जो Claude Code इस्तेमाल करता है। Admin commands को `litellm_admin_key` भी चाहिए ([Admin कमांड्स](#admin-commands) देखें)।

## एक झलक

### Budget पर नज़र रखें

<p align="center">
  <img src="../evidence/statusline.png" alt="Prompt के नीचे litellm-key status line के साथ Claude Code" width="92%">
</p>

`/litellm models` बताता है कि key किन models को call कर सकती है, और `/litellm keys` आपकी अपनी keys:

<p align="center">
  <img src="../evidence/keys.png" alt="/litellm models और /litellm keys का output" width="92%">
</p>

### करीब से देखें: usage, models, details

Pane में चार tabs हैं। Overview ऊपर वाला dashboard है; **Usage** पिछले 7, 14 या 30 दिनों को bars में खींचता है, spend, requests या tokens गिनता है, किसी दिन के models देखने के लिए आपको वह दिन चुनने देता है, और बताता है कि पिछले दिनों के मुक़ाबले कौन-सा model बदला:

```text
 1: Overview   2: Usage   3: Models  4: Details

 Spend per day (UTC)                7d   d: 14d  30d  m: chart: spend  v: CSV

 $11.4                                                               ██████
                                       ▁▁▁▁▁▁    ▇▇▇▇▇▇              ██████
                                       ██████    ██████              ██████
                   ▇▇▇▇▇▇              ██████    ██████    ▃▃▃▃▃▃    ██████
         ▅▅▅▅▅▅    ██████              ██████    ██████    ██████    ██████
    $0   ██████    ██████              ██████    ██████    ██████    ██████
           Wed       Thu       Fri       Sat       Sun       Mon       Tue
         $3.10     $5.40       ·       $7.90     $9.20     $4.40     $11.4

 Spend        $41.37 · $5.91/day
 Requests     369 · $0.112 each
 Failed       4 requests (1.1%)
 Peak day     $11.37 on Tue Oct 6
 Trend        ▲ 34% vs the 7 days before (full days)

 By model, last 7 days · ▲▼ vs the 7 before ─────────────────────────────────
 claude-sonnet-4-5  ▄▄▄▄▄▄▄▄▄▄▁▁▁▁▁▁▁▁▁▁  52%  $21.51 ▲ 34% · 189 requests
 claude-opus-4-1    ▄▄▄▄▄▄▁▁▁▁▁▁▁▁▁▁▁▁▁▁  28%  $11.58 ▲ 34% · 99 requests
```

**Models** वह सब list करता है जो key call कर सकती है, साथ में हर model ने इस range में कितना खर्च किया (spend या नाम से sort करें, और लंबी list को छोटा करने के लिए filter में टाइप करें); **Details** में वह है जो proxy ने key के बारे में बताया, उसका LiteLLM version और database की स्थिति, और `/key/info` में कितना समय लगा। आपकी चुनी range, sort और chart अगली बार के लिए याद रखे जाते हैं, और `/litellm` pane को उसी tab पर खोलता है जिस पर आपने उसे छोड़ा था।

### Report माँगें, या उसे किसी script को सौंपें

```text
/litellm pace
Budget     $41.37 / $50.00 (83%) · $8.63 left · resets in 9d 3h (30d)
Runway     out in 1d 6h at $6.75/day · resets in 9d 3h
Allowance  $0.95/day to last · 86% less than lately
Headroom   about 76 more requests at $0.112 each
Today      $11.37 · 102 requests · 2.2× the usual day ($5.21)
Session    +$0.40 since 03:03 (12m ago)
```

```bash
claude -p "/litellm check"; echo $?    # WARNING · 83% of budget … (exit 1)
claude -p "/litellm json" | jq .budget.percent
claude -p "/litellm csv 30" > usage.csv
```

### गड़बड़ी जल्दी पकड़ें, और उसका सही नाम बताएँ

Plugin एक सामान्य *401* दिखाने की बजाय blocked key, expired key और ग़लत key में फ़र्क़ करके बताता है:

<table>
  <tr>
    <td width="50%"><img src="../evidence/warning.png" alt="Budget का 86% इस्तेमाल हो चुका है"><br><sub><b>86%</b>: warning toast और status line</sub></td>
    <td width="50%"><img src="../evidence/over-budget.png" alt="Budget से ज़्यादा खर्च"><br><sub><b>Over budget</b>: एक banner जो budget सामान्य होने तक बना रहता है</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="../evidence/blocked.png" alt="Key blocked है"><br><sub><b>Blocked</b> key, साफ़ तौर पर blocked बताई गई</sub></td>
    <td width="50%"><img src="../evidence/expired.png" alt="Key expired है"><br><sub><b>Expired</b> key, साफ़ तौर पर expired बताई गई</sub></td>
  </tr>
</table>

### Key बनाएँ

<table>
  <tr>
    <td width="50%"><img src="../evidence/key-new-dialog.png" alt="Key बनाने से पहले native confirmation"><br><sub>पहले preview, फिर Claude Code का native confirmation</sub></td>
    <td width="50%"><img src="../evidence/key-new-done.png" alt="Key clipboard में copy हो गई"><br><sub>Secret clipboard में जाता है। Transcript में सिर्फ़ <code>sk-…9FKg</code> दिखता है</sub></td>
  </tr>
</table>

### Extra budget दें

<table>
  <tr>
    <td width="50%"><img src="../evidence/grant-dialog.png" alt="Budget grant का preview"><br><sub><code>$25 → $35 (+$10)</code>, कितना खर्च हो चुका है, और कितना बचेगा</sub></td>
    <td width="50%"><img src="../evidence/grant-recovers.png" alt="Grant के बाद key में फिर से गुंजाइश है"><br><sub>Apply हुआ और वापस पढ़ा गया; status line भी उसी के साथ बदलती है (101% → 79%)</sub></td>
  </tr>
</table>

### जब team हर member पर cap लगाती है

Team हर member के खर्च पर cap लगा सकती है (`team_member_budget`)। Key का अपना budget ठीक होने पर भी proxy request को मना कर देता है, इसलिए plugin इस cap को पढ़कर `Member` meter के रूप में दिखाता है, और over-budget banner उसका नाम लेता है:

<p align="center">
  <img src="../evidence/member-cap.png" alt="Cap पार कर चुके Member meter वाला pane, prompt के ऊपर banner, और key की organization का नाम" width="92%">
</p>

<sub>यह screenshot `dev/mock-litellm.py --scenario member` पर लिया गया है। Proxy virtual key को member का total नहीं बताता, इसलिए meter <b>इस key का spend</b> गिनता है और यह साफ़ बताता भी है। वह कम दिख सकता है, और जिस cap का reset होता है उसके सामने ज़्यादा भी दिख सकता है (reset member का spend शून्य करता है, key का नहीं), इसलिए banner सिर्फ़ उसी cap के लिए दिखता है जो कभी reset नहीं होता। Key की organization का नाम भी दिखता है; उसका budget सिर्फ़ admin के लिए है, <code>/litellm org</code> उसे पढ़ता है।</sub>

### Fallback chains पढ़ें

<p align="center">
  <img src="../evidence/fallbacks-filtered.png" alt="/litellm fallbacks cloud/auto" width="92%">
</p>

### Model की कीमत जानें

<p align="center">
  <img src="../evidence/models-prices.png" alt="प्रति million tokens input और output की कीमत और context window के साथ /litellm models" width="92%">
</p>

### और proxy भी यही कहता है

ऊपर जो कुछ भी दिखा, वह असली LiteLLM v1.99.1 का admin UI है, जो दिखा रहा है कि plugin ने क्या किया:

<table>
  <tr>
    <td width="50%"><img src="../evidence/litellm-ui-keys.png" alt="LiteLLM UI का Virtual Keys पेज"><br><sub>Claude Code से बनाई और बढ़ाई गई keys; एक expired है</sub></td>
    <td width="50%"><img src="../evidence/litellm-ui-usage.png" alt="LiteLLM UI का Usage पेज"><br><sub>Spend Usage में दिखता है</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="../evidence/litellm-ui-users.png" alt="LiteLLM UI का Internal Users पेज"><br><sub>User का proxy role (<code>internal_user</code>, <code>proxy_admin</code>) वही है जो pane की <b>Role</b> line दिखाती है</sub></td>
    <td width="50%"></td>
  </tr>
</table>

## कमांड्स

| कमांड | क्या करता है |
| --- | --- |
| `/litellm` | Pane को उसी tab पर खोलता है जिस पर आपने उसे छोड़ा था (और एक line का summary देता है)। Screen न हो तो: उस tab को text के रूप में print करता है। |
| `/litellm tab <name>` | Pane को `overview`, `usage`, `models`, `details`, `ping` या `admin` पर खोलता है (या 1 से 6; `admin` सिर्फ़ proxy admins के लिए)। |
| `/litellm refresh` | अभी दोबारा पढ़ता है। |
| `/litellm info` | पूरा summary transcript में print करता है। |
| `/litellm status` | Status line को text के रूप में print करता है। |
| `/litellm pace` | Budget किस ओर जा रहा है, टिके रहने के लिए वह रोज़ कितना खर्च कर सकता है, और यही team और user के लिए भी। |
| `/litellm usage [7\|14\|30]` | रोज़ का spend, requests और tokens एक table में, totals और models के साथ। |
| `/litellm compare [7\|14]` | पिछले पूरे दिन, उनसे पहले के उतने ही दिनों के मुक़ाबले, कुल मिलाकर और model-दर-model। |
| `/litellm day [when]` | Model के हिसाब से एक दिन: `today`, `yesterday`, `2026-10-03`, `10-03` या हफ़्ते का कोई दिन (`mon`)। |
| `/litellm models [text]` | इस key से call हो सकने वाले models की list, हर model की प्रति million tokens कीमत और context window के साथ; text देने पर सिर्फ़ वे जिनके नाम में वह text हो। |
| `/litellm check [warn%]` | `OK`, `WARNING`, `CRITICAL` या `UNKNOWN`, और `claude -p` run का exit code: 0, 1, 2, 3। अपनी cap से ऊपर गया budget, या ऐसी key जिसे proxy blocked, expired या rejected बताता है, `CRITICAL` है; जो proxy जवाब नहीं देता वह `UNKNOWN` है। |
| `/litellm json` | Key के बारे में plugin जो कुछ जानता है, JSON में (key नहीं, hash नहीं)। |
| `/litellm csv [7\|14\|30]` | दिन CSV में। |
| `/litellm copy [what]` | किसी report को clipboard पर रखता है: `overview`, `usage`, `models`, `details`, `pace`, `compare`, `csv` या `json`। |
| `/litellm share [what]` | किसी report को Claude को नज़र से बाहर सौंपता है, ताकि अगला सवाल उसी के बारे में हो सके। |
| `/litellm ping` | Plugin जो हर endpoint पढ़ता है उसे आज़माता है, उसके status और समय के साथ। |
| `/litellm auth` | उन सभी जगहों की सूची जहाँ से key आ सकती है (`litellm_key`, `header`, `auth_token`, `api_key`, `helper`, `proxy_key`), कौन-सी उपयोग में है और proxy किन्हें स्वीकार करता है (हर एक के लिए एक `/key/info`, keys masked)। उपयोग वाली key अमान्य हो तो exit code 3। |
| `/litellm auth use <name>` | अगली रीडिंग के लिए एक स्रोत रखता है, या पलटने के लिए `auto`। पहले proxy पर key जाँचता है और अस्वीकृत या गायब key को मना कर देता है (`--force` अस्वीकृत को भी रखता है)। plugin इसे सहेजता है और यह `auth_source` option से ऊपर है। |
| `/litellm debug` | दिखाता है कि URL और keys कहाँ से आ रही हैं (हमेशा masked), क्या-क्या आज़माया गया और नतीजा क्या रहा। |
| `/litellm close` | Pane बंद करता है। |
| `/litellm keys [--user ID \| --team ID\|alias \| --all]` | Keys की list। Default: आपके अपने user की keys। 🔐 |
| `/litellm key new <alias> [flags]` | Key बनाता है। 🔐 |
| `/litellm key block <alias\|hash>` / `unblock` | Key को block करता है या वापस चालू करता है। 🔐 |
| `/litellm key set <alias\|hash> [flags]` | Key के models, limits, expiry या alias बदलता है। 🔐 |
| `/litellm key reset-spend <alias\|hash>` | Key के spend counter को वापस शून्य पर set करता है। 🔐 |
| `/litellm grant <amount> [--key \| --user \| --team \| --org] [--set]` | Budget जोड़ता है। 🔐 |
| `/litellm org [id\|alias]` | किसी organization का budget; नाम न दें तो: key की अपनी organization, वरना list। 🔐 |
| `/litellm fallbacks [model]` | Router की fallback chains, चाहें तो नाम से मेल खाने वाले models के लिए। 🔐 |

🔐 = admin command, नीचे देखें। Pane में (click से या `ctrl+x` `tab` से focus करें): `1` से `6` tab बदलते हैं, `r` refresh करता है, `c` आप जिस tab पर हैं उसे copy करता है, `q` बंद करता है, arrow keys से scroll होता है; हर button अपनी key का नाम बताता है (`Refresh (r)`, `Copy (c)`, `Close (q)`)। Usage पर `d` 7, 14 और 30 दिनों में घूमता है, `m` spend, requests और tokens में, `v` दिनों को CSV के रूप में copy करता है; Models पर `s` sort करता है और `f` filter पर जाता है। खाली prompt पर `Esc` भी pane को बंद कर देता है (Models पर वह सिर्फ़ filter से बाहर निकलता है)।

Command में typo हो तो एक सुझाव मिलता है (`Did you mean "usage"?`)। जो काम माँगा गया, वह न हो सके तो एक वाक्य में बता दिया जाता है; और scripts के लिए बने commands (`check`, `json`, `csv`, `ping`) में बताने को कुछ न हो तो exit code 3 मिलता है।

Pane उपलब्ध जगह के हिसाब से ढल जाता है: conversation के बगल में (full screen, 110 columns से) हर meter दो lines लेता है; prompt के ऊपर, 122 columns से, meters एक table बन जाते हैं; और संकरे terminals में यह हर meter के लिए दो lines ही रखता है, या `compact_pane` enable करने पर **compact** हो जाता है। Conversation के बगल में pane में titles वाले sections (`BUDGETS`, `KEY`, `LAST 7 DAYS`, `TOP MODELS`) दिखते हैं और हफ़्ते के हर दिन के नीचे एक letter होता है; `TOP MODELS` सबसे ज़्यादा spend करने वाले पाँच models को rank करता है, हर model के साथ हफ़्ते में उसका हिस्सा एक bar के रूप में। लंबा नाम बीच से काट दिया जाता है, ताकि `claude-sonnet-4-5` और `claude-sonnet-4-6` अलग-अलग पहचाने जा सकें। Color कभी अकेला signal नहीं होता: `▲` उस budget को दिखाता है जो अपनी cap के क़रीब है, `✖` उसे जो पूरी तरह खर्च हो चुका है, और बिना spend वाला दिन `·` होता है, कभी छोटा bar नहीं।

**Runway.** `Runway` row (pane में और `/litellm info` में) पिछले 7 दिनों की pace (इससे नई key के लिए कम दिन, पर एक दिन से कम कभी नहीं) की cap से तुलना करता है: `lasts until the reset at $2.18/day`, या budget के पहले ही पूरी तरह खर्च हो जाने पर `out in 2d 6h at $2.18/day · resets in 6d 12h`। Status line `out in 2d 6h at this pace` तभी जोड़ती है जब ऐसा होने वाला हो: reset से पहले, या बिना reset वाली key के लिए 3 दिनों के भीतर। बिना cap वाली key, पहले से पूरी तरह खर्च हो चुकी key, और वह key जिसका reset due हो चुका है, इन तीनों के लिए forecast नहीं दिखता।

<p align="center">
  <img src="../evidence/runway.png" alt="ऐसी key का pane जिसका budget जल्द खत्म होने वाला है: Runway row और status line चेतावनी देती हैं, और हफ़्ते को model के हिसाब से बाँटा गया है" width="92%">
</p>

<sub>`dev/mock-litellm.py --scenario warning` पर ली गई screenshot: local lab में forecast करने लायक एक हफ़्ते की history नहीं है।</sub>

<p align="center">
  <img src="../evidence/help.png" alt="/litellm help" width="92%">
</p>

<a id="admin-commands"></a>

## Admin कमांड्स

Keys को पढ़ने और बदलने के लिए proxy admin होना ज़रूरी है। **`litellm_admin_key`** option set करें (यह आपके OS credential store में रखी जाती है, `settings.json` में कभी नहीं)। इसके बिना plugin आपकी virtual key से कोशिश करता है और अगर proxy मना कर दे, तो आपको ठीक यही बता देता है।

```text
/litellm key new ci-runner --budget 5 --every 7d --rpm 60 --user ana@example.com
/litellm key new batch --budget 20 --models cloud/auto,cloud/auto-long --expires 30d --team platform-eng
/litellm grant 10 --key claude-code-ana          # +$10 on top of the current budget
/litellm grant 200 --team platform-eng --set     # cap the team at exactly $200
/litellm grant 25 --org acme                     # +$25 on the organization (LiteLLM before 1.102, or enterprise)
/litellm key set ci-runner --models cloud/auto --rpm 30 --expires 14d
/litellm key set ci-runner --rpm none --expires never   # none removes a limit; --models all clears the list
/litellm key reset-spend ci-runner               # the budget counter back to $0
/litellm key block old-contractor
/litellm fallbacks cloud/auto
```

| `key new` flag | मतलब |
| --- | --- |
| `--budget 10` | Spend की सीमा, dollars में। |
| `--every 30d` | Budget window: हर 30 दिन में reset होता है (`s m h d w mo`)। |
| `--soft 8` | Soft alert threshold। |
| `--models a,b` / `--models all` | वे models जिन्हें key call कर सकती है (default: सभी)। |
| `--rpm 60` / `--tpm 100000` / `--parallel 4` | Rate limits। |
| `--expires 30d` | इतने समय बाद key काम करना बंद कर देती है। |
| `--user ID` / `--team ID\|alias` | Key का मालिक कौन है (और किसका budget भी लागू होता है)। |

| `key set` flag | मतलब |
| --- | --- |
| `--models a,b` / `--models all` | Key जिन models को call कर सकती है उन्हें बदलता है (`all`: सभी models)। |
| `--rpm N` / `--tpm N` / `--parallel N` | कोई limit set करता है; `none` उसे हटा देता है। |
| `--expires 30d` / `--expires never` | अभी से इतने समय बाद expire हो जाती है, या कभी नहीं। |
| `--alias NEW` | Key का नाम बदलता है। |

जो field आप छोड़ देते हैं, वह जैसा है वैसा ही रहता है। Preview हर field के लिए `before → after` दिखाता है, और चेतावनी देता है जब वह key वही हो जिसे Claude Code इस्तेमाल कर रहा है।

हर admin command पर लागू सुरक्षा नियम:

- **पहले preview।** `--dry-run` वहीं रुक जाता है; `--yes` confirmation छोड़ देता है; वरना Claude Code का native dialog पूछता है (**Apply** / **Cancel**)।
- **Read-back।** Grant के बाद plugin proxy से budget दोबारा पढ़ता है और वह बताता है जो वहाँ *मौजूद है*, वह नहीं जो उसने भेजा था।
- **नया secret transcript में कभी नहीं आता।** वह clipboard में जाता है। अगर clipboard उसे नहीं ले पाता, तो key को **वापस delete** कर दिया जाता है (rollback), बजाय इसके कि उसे ऐसी हालत में छोड़ा जाए जहाँ पढ़ा ही न जा सके। `--reveal` उसे print करता है, इस चेतावनी के साथ कि अब वह transcript में save हो चुका है।
- **Raw `sk-…` values को key reference के रूप में refuse किया जाता है:** alias या key hash इस्तेमाल करें। Unknown flags error हैं, चुपचाप ignore नहीं होते।
- **सही आँकड़े।** `grant` बताता है जब spend पहले से नए budget से ज़्यादा हो, जब जोड़ने के लिए कोई cap ही न हो (`--set` इस्तेमाल करें), जब कुछ बदलेगा ही नहीं, और जब `--user` ऐसा user बना देगा जिसे proxy ने पहले कभी देखा ही नहीं।
- **Admin key** सिर्फ़ उसी proxy को भेजी जाती है जो आपके session की अपनी key पहले ही accept कर चुका हो, और कभी print नहीं होती (errors में redact की जाती है)।

आज LiteLLM v1.99.1 और v1.104.0 पर extra budget के रूप में *क्या* दिया जा सकता है: **key** का budget, **user** का budget, या **team** का budget (`--team`, जिसके लिए proxy admin चाहिए) बढ़ाना, increment के रूप में या absolute value (`--set`) के रूप में। **Organization** budget (`--org`) v1.101 तक काम करता है; v1.102 से proxy organizations को enterprise licenses के लिए रखता है और plugin यह बता देता है। *अस्थायी* budget बढ़ोतरी (`temp_budget_increase`) और per-model budgets proxy की तरफ़ से सिर्फ़ enterprise में हैं ([Budgets](#budgets-what-litellm-can-and-cannot-do) देखें), इसलिए plugin इन्हें दिखावा करने की बजाय offer ही नहीं करता।

<a id="budgets-what-litellm-can-and-cannot-do"></a>

## Budgets: LiteLLM क्या कर सकता है और क्या नहीं

LiteLLM v1.99.1 (open-source proxy, बिना license) पर live जाँचा गया; member cap और organizations को v1.104.0 पर भी जाँचा गया:

| Budget | काम करता है? | कैसे |
| --- | --- | --- |
| **Key** के हिसाब से (cap + reset window) | ✅ | `/litellm key new --budget 10 --every 30d`; बढ़ाने के लिए `/litellm grant 5 --key NAME` |
| **User** के हिसाब से | ✅ | `/litellm grant 5 --user ID` (user की हर key पर लागू होता है) |
| **Team** के हिसाब से | ✅ | `/litellm grant 50 --team NAME` (proxy admin चाहिए) |
| Team के **member** के हिसाब से (`team_member_budget`) | 👀 सिर्फ़ पढ़ने के लिए | उस team में user की requests को block करता है (HTTP 429, v1.104 से 422)। Pane cap को `Member…` के रूप में दिखाता है; इसे LiteLLM UI या API में set करें। Virtual key member का total नहीं पढ़ सकती, इसलिए meter **इस key का spend** गिनता है और यह साफ़ बताता भी है। Reset member का spend शून्य करता है, key का नहीं, इसलिए over-budget banner सिर्फ़ उसी cap के लिए दिखता है जो कभी reset नहीं होता; जिस cap का reset होता है उसके सामने meter चेतावनी देता है, block होने का दावा नहीं करता |
| **Organization** के हिसाब से | ✅ v1.101 तक · ⛔ v1.102 से enterprise | उसकी हर key को block करता है (HTTP 429)। Virtual key इसे नहीं पढ़ सकती: pane organization का नाम बताता है, `/litellm org` budget दिखाता है (admin), `grant --org` उसे बढ़ाता है |
| एक key पर कई windows (`budget_limits`, जैसे $5/hour + $50/month) | सिर्फ़ पढ़ने के लिए | proxy में हों तो `Window 1h` meters के रूप में दिखते हैं |
| Key पर **model** के हिसाब से (`model_max_budget`) | ⛔ enterprise | proxy जवाब देता है *"You must have an enterprise license to set model_max_budget"*, `/budget/new` के लिए भी। अगर आपके proxy में license है, तो pane वे meters दिखाता है (`Model gpt-4o`) |
| Temporary budget increase (`temp_budget_increase`) | ⛔ enterprise | open-source proxy यह field accept कर लेता है और उसे कभी लागू (enforce) नहीं करता |

**License के बिना per-model budget:** हर model के लिए एक अलग key बनाएँ, हर एक का अपना cap हो, जैसे
`/litellm key new auto-only --models cloud/auto --budget 5 --every 30d`। वह key सिर्फ़ उसी model को call कर सकती है और $5 पर रुक जाती है।

## कॉन्फ़िगरेशन

Plugin वही URL और key पढ़ता है जो Claude Code इस्तेमाल करता है, इस क्रम में (पहले process variables, फिर `settings.json` का `env` block):

| क्या | कहाँ से |
| --- | --- |
| URL | option `litellm_url`, `ANTHROPIC_BASE_URL`, `LITELLM_PROXY_API_BASE` |
| Key | option `litellm_key`, `ANTHROPIC_CUSTOM_HEADERS` में `x-litellm-api-key` header, `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_API_KEY`, `LITELLM_PROXY_API_KEY` |

अगर URL किसी pass-through route पर ख़त्म होता है (`/anthropic`, `/bedrock`, `/v1`…), तो plugin proxy root भी आज़माता है। Key सिर्फ़ उसी URL के साथ इस्तेमाल होती है जिसकी वह है: environment की keys कभी किसी दूसरे host के `litellm_url` पर नहीं जातीं, और `LITELLM_PROXY_API_BASE` सिर्फ़ `LITELLM_PROXY_API_KEY` के साथ जोड़ी जाती है।

सभी options optional हैं (install के समय Claude Code कहता है कि वे "not set" हैं; इसमें कोई हर्ज नहीं)। इन्हें `/plugin configure litellm-key@cc-litellm` से बदलें, या `claude plugin configure litellm-key@cc-litellm --values-stdin` से, जिसमें strings का एक JSON object दें।

| Option | Default | किसलिए |
| --- | --- | --- |
| `litellm_url` | खाली | Default जगह पर न होने वाला proxy (LiteLLM के ज़रिए Bedrock/Vertex, prefix वाला URL)। |
| `litellm_key` | खाली | कोई explicit key। 🔒 credential store में रखी जाती है, `settings.json` में नहीं। |
| `auth_source` | `auto` | कौन-सी key इस्तेमाल हो। `auto` पहला वह स्रोत लेता है जिसमें key हो; जान-बूझकर चुनने के लिए `litellm_key`, `header`, `auth_token`, `api_key`, `helper` या `proxy_key` सेट करें। `/litellm auth` बताता है कौन-सी मान्य हैं, और `/litellm auth use <नाम>` options बदले बिना एक चुन देता है। |
| `litellm_admin_key` | खाली | `keys`, `key new/set/reset-spend/block/unblock`, `grant`, `org`, `fallbacks` के लिए admin key। 🔒 वही storage। कभी print नहीं होती। |
| `refresh_seconds` | 60 | पढ़ने का interval (15 से 3600)। हर turn के बाद भी पढ़ता है, ज़्यादा से ज़्यादा हर 20 s में। |
| `warn_percent` | 80 | पहली budget warning (95% और 100% पर भी warn करता है)। |
| `daily_alert` | 0 (बंद) | key का आज का spend इतने dollars तक पहुँचते ही warn करता है: दिन में एक toast, status line और pane। चालू होने पर usage history हर 3 मिनट में पढ़ी जाती है। |
| `show_toasts` | yes | वे toasts जो budget, daily alert, expiry के क़रीब पहुँची key और failing proxy के बारे में warn करते हैं। बंद होने पर warnings status line और pane में ही रहती हैं। |
| `show_status_line` | yes | Prompt के नीचे की line। |
| `show_speed` | `yes` | model के जवाब की गति status line की शुरुआत में दिखाता है (`⚡ 42 tok/s · …`), **जवाब आते समय live**: आया हुआ text (4 अक्षर ≈ 1 token) पहले टुकड़े के बाद के समय से भाग दिया जाता है; step ख़त्म होने पर असली output-token गिनती मानी जाती है। जब तक कुछ मापने को न हो, कुछ नहीं दिखता, और 2 मिनट से पुरानी गति हटा दी जाती है। `/litellm debug` session का औसत भी दिखाता है। |
| `show_context` | `yes` | status line में दिखाता है कि model की context window कितनी भरी है (`🧠 84k/200k 42%`): पिछले step ने जो पढ़ा (input और cached input) और जो लिखा, proxy की model prices में दी window (`max_input_tokens`) के मुकाबले। window न मिले तो सिर्फ़ इस्तेमाल हुए tokens (`🧠 84k`)। status line ज़रूरी है; `/litellm debug` भी दिखाता है। |
| `show_related` | yes | `/user/info` और `/team/info` पढ़ें: वे budgets भी requests को block कर सकते हैं। |
| `show_usage` | yes | `/user/daily/activity` (LiteLLM का एक beta endpoint) पढ़ें: पिछले 30 दिनों का usage, जिस पर Usage और Models tabs, reports, runway और daily alert टिके हैं। |
| `compact_pane` | no | संकरे terminals (74 से 121 columns) में prompt के ऊपर compact pane: हर line पर एक meter, facts अगल-बगल। |

## डेटा कहाँ से आता है

**Watching** सिर्फ़ पढ़ता है (`GET`), हमेशा आपकी अपनी key से:

| Endpoint | किसलिए |
| --- | --- |
| `/key/info` | Alias, spend, budget और windows, reset, limits, expiry, status, models, per-model budgets। हर read पर। |
| `/user/info`, `/team/info` | Key के user और team का budget, और team की per-member cap, जब cap लगा हो। हर read पर। |
| `/v1/models` | वे models जो वाकई allowed हैं। हर 10 मिनट में। |
| `/model_group/info` | उन models की प्रति token कीमत और context window (proxy अपने सभी models के लिए जवाब देता है; plugin सिर्फ़ allowed वाले रखता है)। हर 10 मिनट में। |
| `/user/daily/activity` | पिछले 30 दिनों का spend, requests, tokens और models, दिन-ब-दिन। हर 10 मिनट में। |
| `/health/readiness` | LiteLLM का version और उसका database जुड़ा है या नहीं। हर 10 मिनट में; proxy न बताए तो कुछ नहीं दिखता, कोई note भी नहीं। |

“हर 10 मिनट में” वाले reads तब हर 3 मिनट में होते हैं जब `daily_alert` सेट हो: वह आज के spend पर नज़र रखता है।

**Managing** तभी होता है जब आप कोई admin command टाइप करते हैं: `GET /key/list`, `/key/info`, `/user/info`, `/team/info`, `/v2/team/list`, `/organization/info`, `/organization/list`, `/router/settings`, और `POST /key/generate`, `/key/delete` (सिर्फ़ rollback के लिए), `/key/block`, `/key/unblock`, `/key/update`, `/key/{hash}/reset_spend`, `/user/update`, `/team/update`, `PATCH /organization/update`।

हर request ज़्यादा से ज़्यादा 4 s इंतज़ार करती है (admin commands के लिए 15 s)। कोई optional read fail हो जाए (403, 404…) तो वह pane में एक शांत note बन जाता है, error नहीं। अगर proxy down हो जाए, तो pane आख़िरी सही reading रखता है, उस पर stale का निशान लगाकर। LiteLLM spend को batches में अपने database में लिखता है, इसलिए numbers एक request से लगभग 10 seconds पीछे रहते हैं।

## प्राइवेसी और सिक्योरिटी

- आपकी key सिर्फ़ उसी proxy तक जाती है जिसे Claude Code पहले से इस्तेमाल करता है, `Authorization` (या `x-litellm-api-key`) header में। किसी URL, log, toast, state या plugin के storage में कभी नहीं; error messages एक filter से गुज़रते हैं जो उसे mask कर देता है।
- Admin key सिर्फ़ उसी proxy root को भेजी जाती है जो आपकी session key पहले ही accept कर चुका हो, और सिर्फ़ तब जब आप कोई admin command टाइप करें।
- Plugin सिर्फ़ उन warnings के ids रखता है जो वह पहले दिखा चुका है, ताकि उन्हें दोहराए नहीं।
- `litellm-key` ये चीज़ें पढ़ता है: `ANTHROPIC_BASE_URL`, `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_API_KEY`, `ANTHROPIC_CUSTOM_HEADERS`, `LITELLM_PROXY_API_BASE` और `LITELLM_PROXY_API_KEY`, साथ ही `settings.json` का `env` block, और HTTP requests करता है। `claude plugin validate plugins/litellm-key` यह सब list कर देता है।

## अगर कुछ दिखाई न दे

| लक्षण | संभावित कारण |
| --- | --- |
| Status line में कुछ नहीं, toast कहता है "not configured" | Claude Code किसी proxy के पीछे नहीं है (`ANTHROPIC_BASE_URL` नहीं है या `api.anthropic.com` है)। |
| "The proxy has no database record for this key" | यह master key है, या सिर्फ़ `config.yaml` वाली key। सिर्फ़ `/key/generate` से बनी keys का data होता है। |
| "The proxy has no database" | Proxy `DATABASE_URL` के बिना चल रहा है: पढ़ने के लिए कोई virtual keys ही नहीं हैं। |
| "does not look like a LiteLLM proxy" | URL किसी और चीज़ की तरफ़ इशारा कर रहा है। `litellm_url` को proxy root पर set करें। |
| "key blocked" / "key expired" | ठीक वही। किसी admin से कहें, या किसी दूसरे session से `/litellm key unblock` चलाएँ। |
| "key rejected (401)" | Invalid key। |
| Usage history नहीं दिख रही | Key का कोई `user_id` नहीं है, या आपके LiteLLM version में beta endpoint मौजूद नहीं है। |
| Admin command कहता है कि admin key चाहिए | `litellm_admin_key` set करें। |
| Admin command "until the proxy accepts this session's key" पर रुका रहता है | यह by design है: admin key सिर्फ़ उसी proxy को भेजी जाती है जिसने आपकी अपनी key accept की हो। उस key को किसी दूसरे session या LiteLLM UI से ठीक करें। |

`/litellm debug` दिखाता है कि plugin ने क्या resolve किया।

## अपने laptop पर असली LiteLLM के साथ आज़माएँ

`dev/litellm` एक पूरा lab है: Docker में Postgres 18 के साथ LiteLLM v1.114.2, इसलिए virtual keys, budgets और spend असली हैं। CI हर बदलाव पर इसे शुरू करता है और smoke test चलाता है।

```bash
docker compose -f dev/litellm/docker-compose.yml up -d          # zero provider keys: canned answers
bun dev/litellm/smoke.ts                                         # live homologation of the plugin's own modules
```

- **`config.mock.yaml`** (default) एक असली "auto" setup की नक़ल करता है: weighted `cloud/auto` group, एक fallback chain, एक context-window fallback, और एक model (`demo/always-429`) जो हमेशा fail होता है ताकि router का fallback साफ़ दिखे। कुछ भी आपकी machine से बाहर नहीं जाता।
- **आपके अपने cluster की routing:** `python dev/litellm/from-cluster.py --namespace NS --configmap CM --secret SECRET` आपके proxy का `config.yaml` और **सिर्फ़** उसमें referenced provider variables पढ़ता है (read-only, `kubectl` से), और एक local `config.cluster.yaml` + `.env` लिखता है (git-ignored: इन्हें कभी commit न करें)। फिर `LITELLM_CONFIG=config.cluster.yaml docker compose -f dev/litellm/docker-compose.yml up -d`।
- **`dev/mock-litellm.py`** UI states के लिए एक छोटा नकली proxy है (`--scenario warning|blocked|…`), Docker के बिना।
- **`dev/evidence/`** वह harness है जिसने इस README का हर screenshot लिया: ConPTY में चलता असली Claude Code, PNG में render किया हुआ। [`dev/evidence/README.md`](../../dev/evidence/README.md) देखें।

## डेवलपमेंट

```bash
claude plugin validate .                                # marketplace
claude plugin validate plugins/litellm-key --strict     # plugin
claude plugin test plugins/litellm-key                  # tests (they use Claude Code's engine)
tsc -p plugins/litellm-key/.claude-plugin/types/tsconfig.json --noEmit  # after one plugin load generates .claude-plugin/types
bash dev/check-file-size.sh                             # no source file over 300 lines
```

Plugin का layout: `hooks/register.tsx` अकेली ऐसी file है जो Claude Code के `$` को छूती है; यह injected ports (`hooks/ports.ts`) बनाती है और events, commands, timers और toasts को जोड़ती है। बाक़ी सब plain functions हैं जो उन ports को लेती हैं, इसलिए वे engine boot किए बिना test में चलती हैं। `hooks/session.ts` reading cycle है (config, ticker, queue में लगा forced refresh); `hooks/credentials.ts` और `hooks/settings.ts` key और options resolve करते हैं; `hooks/litellm.ts` proxy को पढ़ता है, `hooks/parsers.ts` और `hooks/json.ts` जवाबों को normalize करते हैं और `hooks/failures.ts` बताता है कि क्या गड़बड़ हुई; `hooks/alerts.ts` तय करता है कि कौन-से toasts दिखें। `hooks/commands.ts` `/litellm` की command table है और `hooks/admin*.ts` admin commands हैं (`admin.ts` proxy के reads, `admin-targets.ts` key, user और team के lookups, `admin-writes.ts` उसके writes, `admin-plan.ts` previews और plans, `admin-link.ts` admin key का proxy से link, `admin-commands.ts` flow, `args.ts` argument parser)। `hooks/exceeded.ts` और `hooks/band.tsx` over-budget banner हैं; `hooks/summary.ts` text बनाता है, `hooks/view.tsx` और `hooks/parts.tsx` pane बनाते हैं (gauge, section titles, status chip, meter rows); `hooks/format.ts` में pure formatters हैं; `types/index.d.ts` state contract है। Tabs `hooks/tab-*.tsx` हैं (`tab-overview.tsx` वह dashboard है जो tabs से पहले pane में था, `parts-tabs.tsx` उनके साझा हिस्से, `chart.ts` bars); reports `hooks/report-*.ts`, `details.ts` और `probe.ts` (`/litellm ping`) हैं, जो `history.ts` (30 दिन, totals और comparisons) और `guidance.ts` (allowance, headroom, today और session) के ऊपर बने हैं। `hooks/commands-reports.ts` और `commands-share.ts` वे commands हैं जो किसी report को print करते हैं या सौंपते हैं।

## ज्ञात सीमाएँ

- `apiKeyHelper` user के (या संगठन की policy के) `settings.json` से पढ़ा जाता है, किसी project के से कभी नहीं, और `sh -c` से चलता है (10 s timeout, जवाब 5 मिनट रखा जाता है और proxy के key ठुकराने पर तुरंत फिर माँगा जाता है), लेकिन केवल तब जब पहले का कोई स्रोत key न दे: plugin option, `x-litellm-api-key`, `ANTHROPIC_AUTH_TOKEN` और `ANTHROPIC_API_KEY` पहले आते हैं। यह वही command है जो Claude Code पहले से चलाता है; उसका output key की तरह इस्तेमाल होता है और कभी print नहीं होता। `LITELLM_PROXY_API_BASE` या अपने `litellm_url` पर लागू नहीं। `sh` चाहिए (Windows पर Git Bash)।
- `/user/daily/activity` LiteLLM में beta है और बदल सकता है।
- Per-model budgets (`model_max_budget`), temporary budget increases और key regeneration proxy की तरफ़ से सिर्फ़ enterprise में हैं, इसलिए इन्हें offer नहीं किया जाता ([Budgets](#budgets-what-litellm-can-and-cannot-do) देखें)। Fallback chains को edit करने के लिए proxy पर `STORE_MODEL_IN_DB=True` चाहिए, इसलिए `/litellm fallbacks` read-only ही रहता है।
- किसी **organization** का budget key के अपने जवाब में नहीं होता और virtual key उसे पढ़ ही न पाए, ऐसा हो सकता है, इसलिए pane सिर्फ़ organization का नाम बताता है; `/litellm org` उसे admin key से पढ़ता है। Admin key अब भी सिर्फ़ तब भेजी जाती है जब आप admin command टाइप करें, refresh timer पर कभी नहीं।
- किसी team **member** का total virtual key को नहीं बताया जाता: `Member` meter सिर्फ़ इस key का spend गिनता है, इसलिए वह कम दिख सकता है: अगर user की team में कई keys हैं, तो proxy meter के बताने से पहले भी block कर सकता है। जिस cap का reset होता है उसके सामने वह ज़्यादा भी दिख सकता है (reset member का spend शून्य करता है, key का नहीं), इसलिए वहाँ वह चेतावनी देता है और banner शांत रहता है।
- Usage history proxy की activity rows का एक page पढ़ती है; ज़्यादा rows होने पर pane बताता है कि वह अधूरी है। दिन UTC के हैं, जैसे proxy उन्हें गिनता है; आज का दिन अभी चल रहा है, इसलिए comparisons उसे छोड़ देते हैं।
- **Session** row गिनती है कि इस Claude Code session की पहली reading के बाद से key का spend कितना बढ़ा। वह इस session के spend को उसी key वाले किसी दूसरे session के spend से अलग नहीं कर सकती।
- Over-budget banner terminal और desktop surfaces पर बनता है (Claude Code band सिर्फ़ वहीं देता है); बाक़ी जगह status line और pane यही बात बताते हैं।
- Status line से पहले का `⚠` Claude Code हर plugin status entry के लिए ख़ुद बनाता है; इसका मतलब यह नहीं कि key मुसीबत में है (यह बात text बताता है)।
- Claude Code का plugin API early-access है और versions के बीच बदल सकता है।

## लाइसेंस

[MIT](../../LICENSE).

## अन्य भाषाएँ

[English](../../README.md) · [Português (Brasil)](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [Italiano](README.it.md) · [简体中文](README.zh-CN.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md)
