<p align="center">
  <img src="../assets/banner.svg" alt="cc-litellm: dein LiteLLM-Key, Budget und Fallbacks direkt in Claude Code" width="100%">
</p>

<p align="center">
  <a href="#install"><img alt="Claude-Code-Plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-d97757?style=for-the-badge"></a>
  <img alt="LiteLLM v1.114.2 tested" src="https://img.shields.io/badge/LiteLLM-v1.114.2%20tested-6366f1?style=for-the-badge">
  <img alt="Claude Code 2.1.289" src="https://img.shields.io/badge/Claude%20Code-2.1.289%20tested-0ea5e9?style=for-the-badge">
  <img alt="CI" src="https://img.shields.io/github/actions/workflow/status/juninmd/cc-litellm/ci.yml?branch=main&style=for-the-badge&label=CI">
  <img alt="License: MIT" src="https://img.shields.io/github/license/juninmd/cc-litellm?style=for-the-badge&color=22c55e">
  <img alt="Version 0.16.0" src="https://img.shields.io/github/v/release/juninmd/cc-litellm?style=for-the-badge&label=version&color=f472b6"> <!-- x-release-please-version -->
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.pt-BR.md">Português</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <b>Deutsch</b> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.tr.md">Türkçe</a> ·
  <a href="README.hi.md">हिन्दी</a>
</p>

> Dies ist eine Übersetzung der englischen README. Wenn sich die Versionen unterscheiden, gilt die englische als maßgeblich.

# cc-litellm

Ein [Claude-Code](https://code.claude.com)-Plugin für alle, die ihre Modelle über einen **[LiteLLM](https://docs.litellm.ai)-Proxy** nutzen. Es zeigt, was der Proxy über den **virtuellen Key** weiß, den Claude Code verwendet (Budget, Verbrauch, Limits, Ablauf, Modelle, Nutzung der letzten 30 Tage). Admins können außerdem **Keys anlegen und bearbeiten, zusätzliches Budget vergeben, einen Key sperren und die Fallback-Ketten des Routers lesen**, ohne das Terminal zu verlassen.

Dieses Repository ist ein Plugin-Marketplace (`cc-litellm`) mit einem Plugin: [`litellm-key`](../../plugins/litellm-key).

<p align="center">
  <img src="../evidence/pane.png" alt="Das /litellm-Panel neben der Unterhaltung, gegen einen echten LiteLLM-Proxy" width="92%">
</p>

## Das bekommst du

| | | |
| --- | --- | --- |
| 👀 **Beobachten** | **Statuszeile** unter dem Prompt, immer sichtbar | `⚠ litellm-key: 86% of budget · $30.00 of $35.00 · resets in 27d (30d)` |
| | **`/litellm`-Panel** | Balken für Key-, Team-, User- und **Teammitglied**-Budgets, die **Rolle** des Users, Limits, Ablauf, Modelle, 7-Tage-Sparkline, die **Top-Modelle** der Woche und eine **Runway**-Prognose; aktualisiert sich selbst |
| | **Panel-Tabs** | **Usage** (Verbrauch, Requests oder Tokens pro Tag als Balken, über 7, 14 oder 30 Tage, ein Tag zum Auswählen, wie sich jedes Modell bewegt hat), **Models** (was jedes verbraucht hat, ein Filter, eine Sortierung), **Details** (die Felder des Keys, Version und Datenbank von LiteLLM, Latenz) |
| | **Orientierung** | **Allowance** (was pro Tag ausgegeben werden kann, damit es bis zum Reset reicht), **Headroom** (wie viele Requests das Limit noch hergibt), **Today** im Vergleich zum üblichen Tag, **Session** (was diese Claude-Code-Session verbraucht hat, und in welchem Tempo) |
| | **Toasts** | bei 80 % (konfigurierbar), 95 %, 100 %; Key läuft bald ab; Key gesperrt oder abgelaufen; der heutige Verbrauch über deinem **Tagesalarm**. Einmal pro Budgetfenster, auch über Sessions hinweg |
| | **Banner bei Budgetüberschreitung** | ein rotes Band über dem Prompt, das **so lange bleibt, wie ein Budget aufgebraucht ist** (Key, User, Team, Fenster oder Modell) und erst verschwindet, wenn die Zahlen wieder normal sind |
| 📊 **Auswerten** | **`/litellm pace`**, `usage`, `compare`, `day`, `status` | wohin das Budget steuert, die Tage und Modelle als Tabellen, was sich gegenüber den Tagen davor geändert hat, ein Tag nach Modell |
| | **`/litellm check`** | `OK`, `WARNING`, `CRITICAL` oder `UNKNOWN` **und der Exit-Code eines `claude -p`-Laufs** (0 bis 3), für Skripte und Monitoring |
| | **`/litellm json`** / `csv` | alles als JSON, die Tage als CSV; **`copy`** legt jeden Bericht in die Zwischenablage, **`share`** übergibt ihn an Claude, damit du ihn befragen kannst |
| 🛠️ **Verwalten** *(Admin)* | **`/litellm key new`** | einen virtuellen Key anlegen; das Secret landet in deiner **Zwischenablage, nie im Transkript** |
| | **`/litellm grant`** | zusätzliches Budget für einen Key, einen User, ein Team oder eine Organisation, mit Vorschau und Bestätigung |
| | **`/litellm key set`** / `reset-spend` | ändert Modelle, Limits, Ablauf oder Alias eines Keys; setzt dessen Verbrauchszähler auf null |
| | **`/litellm key block`** / `unblock` | einen Key mit einer Zeile stoppen (oder wieder freigeben) |
| | **`/litellm org`** | das Budget einer Organisation, das ein virtueller Key nicht lesen kann |
| | **`/litellm keys`** | Keys auflisten: deine, die eines Users, die eines Teams oder alle |
| | **`/litellm fallbacks`** | die Fallback-Ketten des Routers (`cloud/auto → cloud/auto-long → …`) plus Context-Window-Fallbacks |

Jede Änderung zeigt zuerst eine **Vorschau**, fragt im **nativen Dialog** von Claude Code nach, wird angewendet und **liest das Ergebnis anschließend vom Proxy zurück**.

<a id="install"></a>
## Installation

Braucht ein aktuelles Claude Code: Das Plugin nutzt Function Hooks (eine Early-Access-API), getestet mit 2.1.289.

```text
/plugin marketplace add juninmd/cc-litellm
/plugin install litellm-key@cc-litellm
```

Zum Ausprobieren aus einem Clone, ohne Installation: `claude --plugin-dir ./plugins/litellm-key`.

Wenn Claude Code bereits mit LiteLLM spricht, **musst du nichts konfigurieren**: Das Plugin liest dieselbe URL und denselben Key wie Claude Code. Admin-Befehle brauchen zusätzlich `litellm_admin_key` (siehe [Admin-Befehle](#admin-commands)).

## Ein Rundgang

### Das Budget im Blick

<p align="center">
  <img src="../evidence/statusline.png" alt="Claude Code mit der Statuszeile von litellm-key unter dem Prompt" width="92%">
</p>

`/litellm models` listet auf, was der Key aufrufen darf, `/litellm keys` die Keys, die dir gehören:

<p align="center">
  <img src="../evidence/keys.png" alt="Ausgabe von /litellm models und /litellm keys" width="92%">
</p>

### Genauer hinsehen: Nutzung, Modelle, Details

Das Panel hat vier Tabs. Overview ist das Dashboard oben; **Usage** zeichnet die letzten 7, 14 oder 30 Tage als Balken und zählt Verbrauch, Requests oder Tokens, lässt dich einen Tag für seine Modelle auswählen und sagt, welches Modell sich gegenüber den Tagen davor bewegt hat:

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

**Models** listet auf, was der Key aufrufen darf, samt dem, was jedes Modell im Zeitraum verbraucht hat (nach Verbrauch oder Name sortieren und im Filter tippen, um eine lange Liste einzugrenzen); **Details** gruppiert, was der Proxy über den Key sagte, die LiteLLM-Version und den Zustand der Datenbank sowie wie lange `/key/info` gebraucht hat. Zeitraum, Sortierung und Diagramm, die du wählst, werden für das nächste Mal gemerkt, und `/litellm` öffnet das Panel auf dem Tab, auf dem du es verlassen hast.

### Einen Bericht anfordern, oder ihn an ein Skript übergeben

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

### Probleme früh erkennen und beim Namen nennen

Das Plugin unterscheidet einen gesperrten Key von einem abgelaufenen und von einem falschen, statt nur ein generisches *401* zu melden:

<table>
  <tr>
    <td width="50%"><img src="../evidence/warning.png" alt="86 % des Budgets verbraucht"><br><sub><b>86 %</b>: Warn-Toast und Statuszeile</sub></td>
    <td width="50%"><img src="../evidence/over-budget.png" alt="Budget überschritten"><br><sub><b>Budget überschritten</b>: ein Banner, das bleibt, bis das Budget wieder normal ist</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="../evidence/blocked.png" alt="Key gesperrt"><br><sub><b>Gesperrter</b> Key, als gesperrt benannt</sub></td>
    <td width="50%"><img src="../evidence/expired.png" alt="Key abgelaufen"><br><sub><b>Abgelaufener</b> Key, als abgelaufen benannt</sub></td>
  </tr>
</table>

### Einen Key erzeugen

<table>
  <tr>
    <td width="50%"><img src="../evidence/key-new-dialog.png" alt="Native Bestätigung vor dem Anlegen eines Keys"><br><sub>Vorschau, dann die native Bestätigung von Claude Code</sub></td>
    <td width="50%"><img src="../evidence/key-new-done.png" alt="Der Key wurde in die Zwischenablage kopiert"><br><sub>Das Secret landet in der Zwischenablage. Das Transkript sieht nur <code>sk-…9FKg</code></sub></td>
  </tr>
</table>

### Zusätzliches Budget vergeben

<table>
  <tr>
    <td width="50%"><img src="../evidence/grant-dialog.png" alt="Vorschau einer Budgetvergabe"><br><sub><code>$25 → $35 (+$10)</code>, was verbraucht ist, was übrig bliebe</sub></td>
    <td width="50%"><img src="../evidence/grant-recovers.png" alt="Der Key hat nach der Vergabe wieder Spielraum"><br><sub>Angewendet und zurückgelesen; die Statuszeile folgt (101 % → 79 %)</sub></td>
  </tr>
</table>

### Wenn das Team jedes Mitglied deckelt

Ein Team kann begrenzen, was jedes Mitglied ausgibt (`team_member_budget`). Der Proxy lehnt die Anfrage ab, obwohl das eigene Budget des Keys in Ordnung ist, deshalb liest das Plugin die Obergrenze und zeigt sie als `Member`-Balken, und das Banner bei Budgetüberschreitung nennt sie:

<p align="center">
  <img src="../evidence/member-cap.png" alt="Das Panel mit einem Member-Balken über seiner Obergrenze, das Banner über dem Prompt und die benannte Organisation des Keys" width="92%">
</p>

<sub>Aufgenommen gegen `dev/mock-litellm.py --scenario member`. Der Proxy meldet einem virtuellen Key nicht die Gesamtsumme eines Mitglieds, daher zählt der Balken <b>die Ausgaben dieses Keys</b> und sagt das offen. Er kann zu niedrig anzeigen und bei einer Obergrenze, die zurückgesetzt wird, auch zu hoch (ein Zurücksetzen setzt die Ausgaben des Mitglieds auf null, nicht die des Keys), daher wird das Banner nur für eine Obergrenze ausgelöst, die nie zurückgesetzt wird. Auch die Organisation des Keys wird genannt; ihr Budget ist nur für Admins, <code>/litellm org</code> liest es.</sub>

### Die Fallback-Ketten lesen

<p align="center">
  <img src="../evidence/fallbacks-filtered.png" alt="/litellm fallbacks cloud/auto" width="92%">
</p>

### Wissen, was ein Modell kostet

<p align="center">
  <img src="../evidence/models-prices.png" alt="/litellm models mit dem Preis pro Million Tokens für Ein- und Ausgabe und dem Kontextfenster" width="92%">
</p>

### Und der Proxy stimmt zu

Alles oben Gezeigte ist die echte Admin-UI von LiteLLM v1.99.1, die widerspiegelt, was das Plugin getan hat:

<table>
  <tr>
    <td width="50%"><img src="../evidence/litellm-ui-keys.png" alt="LiteLLM-UI, Virtual Keys"><br><sub>Aus Claude Code angelegte und aufgestockte Keys; einer ist abgelaufen</sub></td>
    <td width="50%"><img src="../evidence/litellm-ui-usage.png" alt="LiteLLM-UI, Usage"><br><sub>Der Verbrauch taucht unter Usage auf</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="../evidence/litellm-ui-users.png" alt="LiteLLM-UI, Internal Users"><br><sub>Die Proxy-Rolle des Users (<code>internal_user</code>, <code>proxy_admin</code>) ist das, was die <b>Role</b>-Zeile des Panels zeigt</sub></td>
    <td width="50%"></td>
  </tr>
</table>

## Befehle

| Befehl | Wirkung |
| --- | --- |
| `/litellm` | Öffnet das Panel auf dem Tab, auf dem du es verlassen hast (und antwortet mit einer einzeiligen Zusammenfassung). Ohne Bildschirm: gibt diesen Tab als Text aus. |
| `/litellm tab <name>` | Öffnet das Panel auf `overview`, `usage`, `models`, `details`, `ping` oder `admin` (oder 1 bis 6; `admin` nur für Proxy-Admins). |
| `/litellm refresh` | Liest sofort neu. |
| `/litellm info` | Gibt die vollständige Zusammenfassung im Transkript aus. |
| `/litellm status` | Gibt die Statuszeile als Text aus. |
| `/litellm pace` | Wohin das Budget steuert, was es pro Tag ausgeben kann, damit es reicht, und dasselbe für Team und User. |
| `/litellm usage [7\|14\|30]` | Verbrauch, Requests und Tokens pro Tag als Tabelle, mit den Summen und den Modellen. |
| `/litellm compare [7\|14]` | Die letzten vollen Tage gegenüber der gleichen Anzahl Tage davor, insgesamt und Modell für Modell. |
| `/litellm day [when]` | Ein Tag nach Modell: `today`, `yesterday`, `2026-10-03`, `10-03` oder ein Wochentag (`mon`). |
| `/litellm models [text]` | Listet die Modelle auf, die dieser Key aufrufen kann, mit ihrem Preis pro Million Tokens und ihrem Context Window; mit einem Text nur die, in deren Namen er vorkommt. |
| `/litellm check [warn%]` | `OK`, `WARNING`, `CRITICAL` oder `UNKNOWN` und der Exit-Code eines `claude -p`-Laufs: 0, 1, 2, 3. Ein Budget über seinem Limit oder ein Key, den der Proxy als gesperrt, abgelaufen oder abgelehnt meldet, ist `CRITICAL`; ein Proxy, der nicht antwortet, ist `UNKNOWN`. |
| `/litellm json` | Alles, was das Plugin über den Key weiß, als JSON (ohne den Key, ohne den Hash). |
| `/litellm csv [7\|14\|30]` | Die Tage als CSV. |
| `/litellm copy [what]` | Legt einen Bericht in die Zwischenablage: `overview`, `usage`, `models`, `details`, `pace`, `compare`, `csv` oder `json`. |
| `/litellm share [what]` | Übergibt einen Bericht unsichtbar an Claude, damit die nächste Frage sich auf ihn beziehen kann. |
| `/litellm ping` | Probiert jeden Endpunkt aus, den das Plugin liest, mit Status und Zeit. |
| `/litellm auth` | Listet jede Quelle, aus der ein Key kommen kann (`litellm_key`, `header`, `auth_token`, `api_key`, `helper`, `proxy_key`), welche in Gebrauch ist und welche der Proxy akzeptiert (je ein `/key/info`, Keys maskiert). Exit-Code 3, wenn der verwendete nicht gültig ist. |
| `/litellm auth use <name>` | Behält eine Quelle für die nächsten Lesungen, oder `auto`, um es rückgängig zu machen. Prüft den Key vorher beim Proxy und lehnt einen abgelehnten oder fehlenden ab (`--force` behält einen abgelehnten). Wird vom Plugin gespeichert und hat Vorrang vor der Option `auth_source`. |
| `/litellm debug` | Zeigt, woher URL und Keys kommen (immer maskiert), was versucht wurde und das Ergebnis. |
| `/litellm close` | Schließt das Panel. |
| `/litellm keys [--user ID \| --team ID\|alias \| --all]` | Listet Keys auf. Standard: die Keys deines eigenen Users. 🔐 |
| `/litellm key new <alias> [flags]` | Legt einen Key an. 🔐 |
| `/litellm key block <alias\|hash>` / `unblock` | Sperrt einen Key oder gibt ihn wieder frei. 🔐 |
| `/litellm key set <alias\|hash> [flags]` | Ändert Modelle, Limits, Ablauf oder Alias eines Keys. 🔐 |
| `/litellm key reset-spend <alias\|hash>` | Setzt den Verbrauchszähler eines Keys auf null zurück. 🔐 |
| `/litellm grant <amount> [--key \| --user \| --team \| --org] [--set]` | Fügt Budget hinzu. 🔐 |
| `/litellm org [id\|alias]` | Das Budget einer Organisation; ohne Namen: die Organisation des Keys selbst, sonst die Liste. 🔐 |
| `/litellm fallbacks [model]` | Fallback-Ketten des Routers, optional für Modelle, die zu einem Namen passen. 🔐 |

🔐 = Admin-Befehl, siehe unten. Im Panel (per Klick oder mit `ctrl+x` `tab` fokussieren): `1` bis `6` wechseln den Tab, `r` aktualisiert, `c` kopiert den Tab, auf dem du bist, `q` schließt, Pfeiltasten scrollen; jede Schaltfläche nennt ihre Taste (`Refresh (r)`, `Copy (c)`, `Close (q)`). Auf Usage geht `d` durch 7, 14 und 30 Tage, `m` durch Verbrauch, Requests und Tokens, `v` kopiert die Tage als CSV; auf Models sortiert `s` und `f` springt in den Filter. `Esc` schließt das Panel ebenfalls, wenn der Prompt leer ist (auf Models verlässt es nur den Filter).

Ein falsch getippter Befehl bekommt einen Vorschlag (`Did you mean "usage"?`). Ein Befehl, der nicht tun kann, was verlangt wurde, sagt das in einem Satz, und die für Skripte gedachten (`check`, `json`, `csv`, `ping`) enden mit dem Exit-Code 3, wenn es nichts zu berichten gibt.

Das Panel passt sich dem verfügbaren Platz an: Neben der Unterhaltung (Vollbild, ab 110 Spalten) belegt jeder Balken zwei Zeilen; über dem Prompt werden die Balken ab 122 Spalten zu einer Tabelle; in schmaleren Terminals bleibt es bei zwei Zeilen pro Balken oder wird **kompakt**, wenn du `compact_pane` aktivierst. Neben der Unterhaltung bekommt das Panel betitelte Abschnitte (`BUDGETS`, `KEY`, `LAST 7 DAYS`, `TOP MODELS`) und unter jedem Wochentag einen Buchstaben; `TOP MODELS` rangiert die fünf Modelle mit dem höchsten Verbrauch, jedes mit seinem Wochenanteil als Balken. Ein langer Name wird in der Mitte gekürzt, damit `claude-sonnet-4-5` und `claude-sonnet-4-6` unterscheidbar bleiben. Farbe ist nie das einzige Signal: `▲` markiert ein Budget, das kurz vor seiner Obergrenze steht, `✖` eines, das aufgebraucht ist, und ein Tag ohne Verbrauch ist ein `·`, nie ein kurzer Balken.

**Runway.** Die Zeile `Runway` (im Panel und in `/litellm info`) setzt das Verbrauchstempo der letzten 7 Tage (bei einem jüngeren Key weniger Tage, nie weniger als einen) ins Verhältnis zur Obergrenze: `lasts until the reset at $2.18/day`, oder `out in 2d 6h at $2.18/day · resets in 6d 12h`, wenn das Budget vorher aufgebraucht wäre. Die Statuszeile ergänzt `out in 2d 6h at this pace` nur, wenn das bevorsteht: vor dem Reset oder innerhalb von 3 Tagen bei einem Key ohne Reset. Ein Key ohne Obergrenze, einer, der bereits aufgebraucht ist, und einer, dessen Reset fällig ist, bekommen keine Prognose.

<p align="center">
  <img src="../evidence/runway.png" alt="Das Panel eines Keys, der bald aufgebraucht ist: Die Zeile Runway und die Statuszeile warnen, und die Woche ist nach Modell aufgeteilt" width="92%">
</p>

<sub>Aufgenommen gegen `dev/mock-litellm.py --scenario warning`: Im lokalen Labor gibt es keine Woche an Verlauf, auf deren Basis sich prognostizieren ließe.</sub>

<p align="center">
  <img src="../evidence/help.png" alt="/litellm help" width="92%">
</p>

<a id="admin-commands"></a>
## Admin-Befehle

Lesen und Ändern von Keys erfordert einen Proxy-Admin. Setze die Option **`litellm_admin_key`** (liegt im Credential Store deines Betriebssystems, nie in `settings.json`). Ohne sie versucht das Plugin es mit deinem virtuellen Key und sagt dir genau das, falls der Proxy ablehnt.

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

| `key new`-Flag | Bedeutung |
| --- | --- |
| `--budget 10` | Ausgabenlimit in Dollar. |
| `--every 30d` | Budgetfenster: Es wird alle 30 Tage zurückgesetzt (`s m h d w mo`). |
| `--soft 8` | Schwellwert für den Soft-Alert. |
| `--models a,b` / `--models all` | Modelle, die der Key aufrufen darf (Standard: alle). |
| `--rpm 60` / `--tpm 100000` / `--parallel 4` | Rate Limits. |
| `--expires 30d` | Nach dieser Zeit funktioniert der Key nicht mehr. |
| `--user ID` / `--team ID\|alias` | Wem er gehört (und dessen Budget ebenfalls gilt). |

| `key set`-Flag | Bedeutung |
| --- | --- |
| `--models a,b` / `--models all` | Ersetzt die Modelle, die der Key aufrufen darf (`all`: alle Modelle). |
| `--rpm N` / `--tpm N` / `--parallel N` | Setzt ein Limit; `none` entfernt es. |
| `--expires 30d` / `--expires never` | Läuft ab jetzt nach dieser Zeit ab, oder nie. |
| `--alias NEW` | Benennt den Key um. |

Ein ausgelassenes Feld bleibt, wie es ist. Die Vorschau zeigt für jedes Feld `before → after` und warnt, wenn der Key derjenige ist, den Claude Code gerade benutzt.

Schutzmechanismen bei jedem Admin-Befehl:

- **Erst die Vorschau.** `--dry-run` hört dort auf; `--yes` überspringt die Bestätigung; sonst fragt der native Dialog von Claude Code (**Apply** / **Cancel**).
- **Read-back.** Nach einem Grant liest das Plugin das Budget erneut vom Proxy und meldet, was dort *steht*, nicht was gesendet wurde.
- **Das neue Secret landet nie im Transkript.** Es geht in die Zwischenablage. Kann die Zwischenablage es nicht aufnehmen, wird der Key **wieder gelöscht** (Rollback), statt unlesbar zu bleiben. `--reveal` gibt es aus, mit dem Hinweis, dass es nun im Transkript gespeichert ist.
- **Rohe `sk-…`-Werte werden als Key-Referenz abgelehnt:** Nutze einen Alias oder den Key-Hash. Unbekannte Flags sind Fehler und werden nicht stillschweigend ignoriert.
- **Ehrliche Zahlen.** `grant` sagt Bescheid, wenn der Verbrauch das neue Budget bereits übersteigt, wenn es kein Limit gibt, auf das aufgeschlagen werden könnte (nutze `--set`), wenn sich nichts ändern würde und wenn `--user` einen User anlegen würde, den der Proxy noch nie gesehen hat.
- **Der Admin-Key** geht nur an den Proxy, der den eigenen Key deiner Session bereits akzeptiert hat, und wird nie ausgegeben (Fehler werden geschwärzt).

Was sich heute mit LiteLLM v1.99.1 und v1.104.0 als zusätzliches Budget vergeben *lässt*: das Budget eines **Keys**, eines **Users** oder eines **Teams** (`--team`, braucht einen Proxy-Admin) anheben, als Zuwachs oder als Absolutwert (`--set`). Ein **Organisations**-Budget (`--org`) funktioniert bis v1.101; ab v1.102 reserviert der Proxy Organisationen für Enterprise-Lizenzen, und das Plugin sagt das. Eine *temporäre* Budgeterhöhung (`temp_budget_increase`) und Budgets pro Modell gibt es proxyseitig nur in der Enterprise-Version (siehe [Budgets](#budgets-what-litellm-can-and-cannot-do)); das Plugin bietet sie daher nicht an, statt sie vorzutäuschen.

<a id="budgets-what-litellm-can-and-cannot-do"></a>
## Budgets: Was LiteLLM kann und was nicht

Live gegen LiteLLM v1.99.1 geprüft (Open-Source-Proxy, ohne Lizenz); das Mitglieder-Limit und die Organisationen wurden zusätzlich mit v1.104.0 geprüft:

| Budget | Funktioniert? | Wie |
| --- | --- | --- |
| Pro **Key** (Limit + Reset-Fenster) | ✅ | `/litellm key new --budget 10 --every 30d`; erhöhen mit `/litellm grant 5 --key NAME` |
| Pro **User** | ✅ | `/litellm grant 5 --user ID` (gilt für jeden Key, den der User besitzt) |
| Pro **Team** | ✅ | `/litellm grant 50 --team NAME` (braucht einen Proxy-Admin) |
| Pro **Mitglied** eines Teams (`team_member_budget`) | 👀 nur lesend | blockiert die Requests des Users in diesem Team (HTTP 429, 422 ab v1.104). Das Panel zeigt das Limit als `Member…`; setze es in der LiteLLM-UI oder -API. Ein virtueller Key kann die Summe des Mitglieds nicht lesen, daher zählt der Balken **den Verbrauch dieses Keys** und sagt das offen. Ein Zurücksetzen setzt den Verbrauch des Mitglieds auf null, nicht den des Keys, daher wird das Banner bei Budgetüberschreitung nur für eine Obergrenze ausgelöst, die nie zurückgesetzt wird; bei einer Obergrenze, die zurückgesetzt wird, warnt der Balken, behauptet aber keine Sperre |
| Pro **Organisation** | ✅ bis v1.101 · ⛔ Enterprise ab v1.102 | sperrt jeden Key darin (HTTP 429). Ein virtueller Key kann es nicht lesen: Das Panel nennt die Organisation, `/litellm org` zeigt das Budget (Admin), `grant --org` erhöht es |
| Mehrere Fenster auf einem Key (`budget_limits`, z. B. $5/Stunde + $50/Monat) | nur lesend | wird als `Window 1h`-Balken angezeigt, wenn der Proxy sie hat |
| Pro **Modell** auf einem Key (`model_max_budget`) | ⛔ Enterprise | der Proxy antwortet *„You must have an enterprise license to set model_max_budget“*, auch bei `/budget/new`. Hat dein Proxy die Lizenz, zeigt das Panel diese Balken (`Model gpt-4o`) |
| Temporäre Budgeterhöhung (`temp_budget_increase`) | ⛔ Enterprise | der Open-Source-Proxy akzeptiert das Feld und erzwingt es nie |

**Budget pro Modell ohne Lizenz:** Lege pro Modell einen Key mit eigenem Limit an, z. B.
`/litellm key new auto-only --models cloud/auto --budget 5 --every 30d`. Der Key kann nur dieses Modell aufrufen und stoppt bei $5.

## Konfiguration

Das Plugin liest dieselbe URL und denselben Key wie Claude Code, in dieser Reihenfolge (zuerst Prozessvariablen, dann der `env`-Block von `settings.json`):

| Was | Woher |
| --- | --- |
| URL | Option `litellm_url`, `ANTHROPIC_BASE_URL`, `LITELLM_PROXY_API_BASE` |
| Key | Option `litellm_key`, der Header `x-litellm-api-key` in `ANTHROPIC_CUSTOM_HEADERS`, `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_API_KEY`, `LITELLM_PROXY_API_KEY` |

Endet die URL auf eine Pass-through-Route (`/anthropic`, `/bedrock`, `/v1`…), probiert das Plugin zusätzlich die Proxy-Wurzel. Ein Key wird nur mit der URL verwendet, zu der er gehört: Umgebungs-Keys gehen nie an eine `litellm_url` auf einem anderen Host, und `LITELLM_PROXY_API_BASE` wird nur mit `LITELLM_PROXY_API_KEY` gepaart.

Alle Optionen sind optional (Claude Code meldet bei der Installation, sie seien „not set“; das ist harmlos). Ändere sie mit `/plugin configure litellm-key@cc-litellm` oder mit `claude plugin configure litellm-key@cc-litellm --values-stdin` und einem JSON-Objekt aus Strings.

| Option | Standard | Wofür |
| --- | --- | --- |
| `litellm_url` | leer | Ein Proxy an einer nicht standardmäßigen Stelle (Bedrock/Vertex über LiteLLM, URL mit Präfix). |
| `litellm_key` | leer | Ein expliziter Key. 🔒 im Credential Store gespeichert, nicht in `settings.json`. |
| `auth_source` | `auto` | Welcher Key verwendet wird. `auto` nimmt die erste Quelle, die einen hat; mit `litellm_key`, `header`, `auth_token`, `api_key`, `helper` oder `proxy_key` wählst du gezielt eine. `/litellm auth` sagt, welche gültig sind, und `/litellm auth use <name>` wählt eine, ohne Optionen zu bearbeiten. |
| `litellm_admin_key` | leer | Admin-Key für `keys`, `key new/set/reset-spend/block/unblock`, `grant`, `org`, `fallbacks`. 🔒 gleicher Speicher. Wird nie ausgegeben. |
| `refresh_seconds` | 60 | Leseintervall (15 bis 3600). Liest außerdem nach jedem Turn, höchstens alle 20 s. |
| `warn_percent` | 80 | Erste Budgetwarnung (warnt außerdem bei 95 % und 100 %). |
| `daily_alert` | 0 (aus) | Warnt, sobald der heutige Verbrauch des Keys so viele Dollar erreicht: ein Toast pro Tag, die Statuszeile und das Panel. Ist sie an, wird der Nutzungsverlauf alle 3 Minuten gelesen. |
| `show_toasts` | `yes` | Die Toasts, die vor dem Budget, dem Tagesalarm, einem ablaufenden Key und einem ausfallenden Proxy warnen. Aus bleiben die Warnungen in der Statuszeile und im Panel. |
| `show_status_line` | `yes` | Die Zeile unter dem Prompt. |
| `show_speed` | `yes` | Zeigt, wie schnell das Modell antwortet, am Anfang der Statuszeile (`⚡ 42 tok/s · …`), **live, während die Antwort eintrifft**: der eingetroffene Text (4 Zeichen ≈ 1 Token) über die Zeit seit dem ersten Stück; am Ende des Schritts zählt die echte Zahl der Ausgabe-Tokens. Es erscheint nichts, bis es etwas zu messen gibt, und eine Geschwindigkeit, die älter als 2 Minuten ist, wird entfernt. `/litellm debug` zeigt auch den Durchschnitt der Sitzung. |
| `show_context` | `yes` | Zeigt in der Statuszeile, wie voll das Kontextfenster des Modells ist (`🧠 84k/200k 42%`): was der letzte Schritt gelesen hat (Eingabe und gecachte Eingabe) plus was er geschrieben hat, gemessen am Fenster des Modells aus den Preisen des Proxys (`max_input_tokens`). Ohne Fenster für das Modell nur die belegten Tokens (`🧠 84k`). Braucht die Statuszeile; `/litellm debug` zeigt es auch. |
| `show_related` | `yes` | `/user/info` und `/team/info` lesen: Auch diese Budgets können Requests blockieren. |
| `show_usage` | `yes` | `/user/daily/activity` (ein Beta-Endpunkt von LiteLLM) lesen: die Nutzung der letzten 30 Tage, auf die sich die Tabs Usage und Models, die Berichte, die Runway und der Tagesalarm stützen. |
| `compact_pane` | `no` | Kompaktes Panel über dem Prompt in schmalen Terminals (74 bis 121 Spalten): ein Balken pro Zeile, Fakten nebeneinander. |

## Woher die Daten kommen

**Beobachten** liest nur (`GET`), immer mit deinem eigenen Key:

| Endpunkt | Wofür |
| --- | --- |
| `/key/info` | Alias, Verbrauch, Budget und Fenster, Reset, Limits, Ablauf, Status, Modelle, Budgets pro Modell. Bei jedem Lesen. |
| `/user/info`, `/team/info` | Budget des Users und des Teams des Keys sowie das Limit pro Teammitglied, sofern begrenzt. Bei jedem Lesen. |
| `/v1/models` | Die tatsächlich erlaubten Modelle. Alle 10 Min. |
| `/model_group/info` | Preis pro Token und Context Window dieser Modelle (der Proxy antwortet für alle seine Modelle; das Plugin behält die erlaubten). Alle 10 Min. |
| `/user/daily/activity` | Verbrauch, Requests, Tokens und Modelle der letzten 30 Tage, Tag für Tag. Alle 10 Min. |
| `/health/readiness` | Die Version von LiteLLM und ob seine Datenbank verbunden ist. Alle 10 Min.; sagt der Proxy es nicht, wird nichts angezeigt, nicht einmal ein Hinweis. |

Die mit „alle 10 Min.“ gekennzeichneten Lesevorgänge laufen alle 3 Minuten, solange ein `daily_alert` gesetzt ist: Der heutige Verbrauch ist das, was er überwacht.

**Verwalten** passiert nur, wenn du einen Admin-Befehl eingibst: `GET /key/list`, `/key/info`, `/user/info`, `/team/info`, `/v2/team/list`, `/organization/info`, `/organization/list`, `/router/settings` und `POST /key/generate`, `/key/delete` (nur Rollback), `/key/block`, `/key/unblock`, `/key/update`, `/key/{hash}/reset_spend`, `/user/update`, `/team/update`, `PATCH /organization/update`.

Jede Anfrage wartet höchstens 4 s (15 s bei Admin-Befehlen). Ein optionaler Lesezugriff, der fehlschlägt (403, 404…), wird zu einer unaufdringlichen Notiz im Panel, nie zu einem Fehler. Fällt der Proxy aus, behält das Panel die letzte gute Messung und markiert sie als veraltet. LiteLLM schreibt den Verbrauch stapelweise in seine Datenbank, daher hinken die Zahlen einem Request um etwa 10 Sekunden hinterher.

## Datenschutz und Sicherheit

- Dein Key wandert nur zu dem Proxy, den Claude Code ohnehin nutzt, im Header `Authorization` (oder `x-litellm-api-key`). Nie in einer URL, einem Log, Toast, State oder im Speicher des Plugins; Fehlermeldungen laufen durch einen Filter, der ihn maskiert.
- Der Admin-Key wird nur an die Proxy-Wurzel gesendet, die deinen Session-Key bereits akzeptiert hat, und nur wenn du einen Admin-Befehl eingibst.
- Das Plugin speichert nur die IDs der bereits angezeigten Warnungen, um Wiederholungen zu vermeiden.
- `litellm-key` liest `ANTHROPIC_BASE_URL`, `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_API_KEY`, `ANTHROPIC_CUSTOM_HEADERS`, `LITELLM_PROXY_API_BASE` und `LITELLM_PROXY_API_KEY`, den `env`-Block von `settings.json` und stellt HTTP-Requests. `claude plugin validate plugins/litellm-key` listet all das auf.

## Wenn etwas nicht angezeigt wird

| Symptom | Wahrscheinliche Ursache |
| --- | --- |
| Nichts in der Statuszeile, Toast sagt „not configured“ | Claude Code läuft nicht hinter einem Proxy (`ANTHROPIC_BASE_URL` fehlt oder zeigt auf `api.anthropic.com`). |
| „The proxy has no database record for this key“ | Es ist der Master-Key oder ein Key, der nur in `config.yaml` steht. Nur mit `/key/generate` erzeugte Keys haben Daten. |
| „The proxy has no database“ | Der Proxy läuft ohne `DATABASE_URL`: Es gibt keine virtuellen Keys zum Lesen. |
| „does not look like a LiteLLM proxy“ | Die URL zeigt auf etwas anderes. Setze `litellm_url` auf die Proxy-Wurzel. |
| „key blocked“ / „key expired“ | Genau das. Frag einen Admin oder führe `/litellm key unblock` aus einer anderen Session aus. |
| „key rejected (401)“ | Ungültiger Key. |
| Der Nutzungsverlauf fehlt | Der Key hat keine `user_id`, oder der Beta-Endpunkt fehlt in deiner LiteLLM-Version. |
| Ein Admin-Befehl meldet, er brauche einen Admin-Key | Setze `litellm_admin_key`. |
| Ein Admin-Befehl wartet „until the proxy accepts this session's key“ | Gewollt: Der Admin-Key geht nur an einen Proxy, der deinen eigenen Key akzeptiert hat. Repariere diesen Key aus einer anderen Session oder in der LiteLLM-UI. |

`/litellm debug` zeigt, was das Plugin aufgelöst hat.

## Mit einem echten LiteLLM auf dem Laptop ausprobieren

`dev/litellm` ist ein vollständiges Labor: LiteLLM v1.114.2 mit Postgres 18 in Docker, damit virtuelle Keys, Budgets und Verbrauch echt sind. Die CI startet es und führt bei jeder Änderung den Smoke-Test aus.

```bash
docker compose -f dev/litellm/docker-compose.yml up -d          # zero provider keys: canned answers
bun dev/litellm/smoke.ts                                         # live homologation of the plugin's own modules
```

- **`config.mock.yaml`** (der Standard) bildet ein echtes „auto“-Setup nach: eine gewichtete `cloud/auto`-Gruppe, eine Fallback-Kette, einen Context-Window-Fallback und ein Modell (`demo/always-429`), das immer fehlschlägt, sodass der Router sichtbar auf den Fallback ausweicht. Nichts verlässt deinen Rechner.
- **Das Routing deines eigenen Clusters:** `python dev/litellm/from-cluster.py --namespace NS --configmap CM --secret SECRET` liest (nur lesend, per `kubectl`) die `config.yaml` deines Proxys und **nur** die Provider-Variablen, auf die sie verweist, und schreibt eine lokale `config.cluster.yaml` + `.env` (git-ignoriert: niemals committen). Danach `LITELLM_CONFIG=config.cluster.yaml docker compose -f dev/litellm/docker-compose.yml up -d`.
- **`dev/mock-litellm.py`** ist ein winziger Fake-Proxy für die UI-Zustände (`--scenario warning|blocked|…`), ohne Docker.
- **`dev/evidence/`** ist das Harness, das jeden Screenshot in dieser README aufgenommen hat: ein echtes Claude Code in einer ConPTY, als PNG gerendert. Siehe [`dev/evidence/README.md`](../../dev/evidence/README.md).

## Entwicklung

```bash
claude plugin validate .                                # marketplace
claude plugin validate plugins/litellm-key --strict     # plugin
claude plugin test plugins/litellm-key                  # tests (they use Claude Code's engine)
tsc -p plugins/litellm-key/.claude-plugin/types/tsconfig.json --noEmit  # after one plugin load generates .claude-plugin/types
bash dev/check-file-size.sh                             # no source file over 300 lines
```

Aufbau des Plugins: `hooks/register.tsx` ist die einzige Datei, die das `$` von Claude Code anfasst; sie baut die injizierten Ports (`hooks/ports.ts`) und verdrahtet Events, Befehle, Timer und Toasts. Alles andere sind reine Funktionen, die diese Ports entgegennehmen und deshalb im Test laufen, ohne die Engine zu starten. `hooks/session.ts` ist der Lesezyklus (Konfiguration, Ticker, vorgemerktes erzwungenes Aktualisieren); `hooks/credentials.ts` und `hooks/settings.ts` lösen den Key und die Optionen auf; `hooks/litellm.ts` liest den Proxy, `hooks/parsers.ts` und `hooks/json.ts` normalisieren die Antworten und `hooks/failures.ts` benennt, was schiefgelaufen ist; `hooks/alerts.ts` entscheidet über die Toasts. `hooks/commands.ts` ist die Befehlstabelle von `/litellm` und `hooks/admin*.ts` die Admin-Befehle (`admin.ts` die Lesezugriffe auf den Proxy, `admin-targets.ts` die Suchen nach Key, User und Team, `admin-writes.ts` seine Schreibzugriffe, `admin-plan.ts` die Vorschauen und Pläne, `admin-link.ts` die Verbindung des Admin-Keys zum Proxy, `admin-commands.ts` der Ablauf, `args.ts` der Argument-Parser). `hooks/exceeded.ts` und `hooks/band.tsx` sind das Banner bei Budgetüberschreitung; `hooks/summary.ts` baut den Text, `hooks/view.tsx` und `hooks/parts.tsx` das Panel (Gauge, Abschnittstitel, Status-Chip, Balkenzeilen); `hooks/format.ts` enthält die reinen Formatierer; `types/index.d.ts` ist der State-Vertrag. Die Tabs sind `hooks/tab-*.tsx` (`tab-overview.tsx` ist das Dashboard, wie das Panel es vor den Tabs hatte, `parts-tabs.tsx` die gemeinsamen Teile, `chart.ts` die Balken); die Berichte sind `hooks/report-*.ts`, `details.ts` und `probe.ts` (`/litellm ping`), über `history.ts` (die 30 Tage, Summen und Vergleiche) und `guidance.ts` (Allowance, Headroom, Today und die Session). `hooks/commands-reports.ts` und `commands-share.ts` sind die Befehle, die einen Bericht ausgeben oder übergeben.

## Bekannte Grenzen

- `apiKeyHelper` wird aus der `settings.json` des Benutzers (oder der Richtlinie der Organisation) gelesen, nie aus der eines Projekts, und über `sh -c` ausgeführt (10 s Timeout, Antwort 5 Minuten behalten und sofort neu erfragt, wenn der Proxy den Key ablehnt), aber nur, wenn keine frühere Quelle einen Key liefert: Plugin-Option, `x-litellm-api-key`, `ANTHROPIC_AUTH_TOKEN` und `ANTHROPIC_API_KEY` kommen zuerst. Es ist derselbe Befehl, den Claude Code ohnehin ausführt; die Ausgabe wird als Key verwendet und nie ausgegeben. Gilt nicht für `LITELLM_PROXY_API_BASE` oder eine eigene `litellm_url`. Braucht `sh` (Git Bash unter Windows).
- `/user/daily/activity` ist in LiteLLM Beta und kann sich ändern.
- Budgets pro Modell (`model_max_budget`), temporäre Budgeterhöhungen und das Neugenerieren von Keys gibt es proxyseitig nur in der Enterprise-Version und werden daher nicht angeboten (siehe [Budgets](#budgets-what-litellm-can-and-cannot-do)). Das Bearbeiten von Fallback-Ketten erfordert `STORE_MODEL_IN_DB=True` auf dem Proxy, daher bleibt `/litellm fallbacks` schreibgeschützt.
- Das Budget einer **Organisation** steht nicht in der Antwort des Keys selbst, und ein virtueller Key darf es unter Umständen nicht lesen; das Panel nennt daher nur die Organisation, `/litellm org` liest es mit einem Admin-Key. Der Admin-Key wird weiterhin nur gesendet, wenn du einen Admin-Befehl eingibst, nie über den Refresh-Timer.
- Die Summe eines **Teammitglieds** wird einem virtuellen Key nicht gemeldet: Der `Member`-Balken zählt nur den Verbrauch dieses Keys und kann daher zu niedrig anzeigen: Hat der User mehrere Keys im Team, kann der Proxy früher sperren, als der Balken anzeigt. Bei einer Obergrenze, die zurückgesetzt wird, kann er auch zu hoch anzeigen (ein Zurücksetzen setzt den Verbrauch des Mitglieds auf null, nicht den des Keys), daher warnt er dort und das Banner bleibt still.
- Der Nutzungsverlauf liest eine Seite der Aktivitätszeilen des Proxys; gibt es mehr, weist das Panel darauf hin, dass er unvollständig ist. Die Tage sind UTC, wie der Proxy sie zählt; der heutige läuft noch, deshalb lassen die Vergleiche ihn aus.
- Die Zeile **Session** zählt, um wie viel der Verbrauch des Keys seit der ersten Lesung dieser Claude-Code-Session gewachsen ist. Sie kann den Verbrauch dieser Session nicht von dem einer anderen Session mit demselben Key unterscheiden.
- Das Banner bei Budgetüberschreitung wird auf Terminal- und Desktop-Oberflächen gezeichnet (nur dort bietet Claude Code das Band an); auf anderen sagen es Statuszeile und Panel.
- Das `⚠` vor der Statuszeile zeichnet Claude Code bei jedem Statuseintrag eines Plugins; es bedeutet nicht, dass der Key in Schwierigkeiten ist (das sagt der Text).
- Die Plugin-API von Claude Code ist Early Access und kann sich zwischen Versionen ändern.

## Lizenz

[MIT](../../LICENSE).

## Weitere Sprachen

[English](../../README.md) · [Português (Brasil)](README.pt-BR.md) · [Español](README.es.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [Italiano](README.it.md) · [简体中文](README.zh-CN.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md)
