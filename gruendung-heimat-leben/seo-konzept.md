# SEO-Konzept — Heimat Leben

**Ausgangslage:** Eine neue Domain ohne Historie, ohne Backlinks, ohne Bestand. Gegen die großen
Immobilienportale ist bei generischen Begriffen nichts zu holen — und es wäre auch das falsche
Ziel. Gewonnen wird hier über **lokale Long-Tail-Suchen mit klarer Absicht**, in einer Nische, die
die Portale nicht bedienen: Menschen, die ein Haus **nicht** an den Höchstbietenden verkaufen
wollen.

**Stand:** September 2026 · gilt für den Start und die ersten zwölf Monate.

---

## 1. Was das Ziel ist — und was nicht

| Ziel | Warum |
|---|---|
| **Gefunden werden von Eigentümern und Erbengemeinschaften rechtsrheinisch** | Das ist der Engpass des ganzen Vorhabens. Ein einziger Anruf kann ein Haus bedeuten. |
| Auffindbar sein für Kommunen, Kirchen, Quartiersmanagement | Konzeptvergaben und Erbbaurechte entstehen aus persönlichen Kontakten, aber sie beginnen oft mit einer Recherche. |
| Grundinformationen für Wohnungssuchende | Sekundär. Entlastet das Telefon und baut die Liste für später auf. |
| **Kein Ziel:** Reichweite, Rankings für „Wohnung Köln“, Traffic-Zahlen | Dafür gibt es nichts zu verkaufen und keine Kapazität. Zehn richtige Besucher schlagen tausend falsche. |

**Die Faustregel für jede Entscheidung:** Bringt es einen Eigentümer ans Telefon? Wenn nein, hat es
keine Priorität.

---

## 2. Suchintentionen und Themencluster

> Suchvolumina sind hier bewusst **nicht** angegeben. Sie schwanken lokal stark und gehören vor der
> Umsetzung einmal mit einem Keyword-Tool geprüft (Google Keyword Planner, Search Console nach den
> ersten Wochen). Die Reihenfolge unten folgt der **Absicht**, nicht dem Volumen — und Absicht ist
> hier wertvoller.

### Cluster A — Verkaufsabsicht, lokal *(höchste Priorität)*

Menschen mit einem konkreten Objekt und einer Entscheidung vor sich.

- `haus verkaufen köln mülheim` · `mehrfamilienhaus verkaufen köln kalk` · `haus verkaufen porz`
- `mehrfamilienhaus verkaufen leverkusen` · `haus verkaufen bergisch gladbach` · `troisdorf`, `rösrath`, `niederkassel`, `siegburg`
- `mietshaus verkaufen köln rechtsrheinisch`
- **Zielseite:** `haus-verkaufen.html`, später eigene Ortsseiten (§ 5)

### Cluster B — Erbfall und Erbengemeinschaft *(höchste Priorität, geringster Wettbewerb)*

Die wertvollste Gruppe: mehrere Beteiligte, langer Entscheidungsweg, oft emotionale Bindung ans
Haus — und selten Interesse am Höchstpreis um jeden Preis.

- `geerbtes haus verkaufen köln` · `erbengemeinschaft haus verkaufen köln`
- `haus aus nachlass verkaufen was beachten`
- `erbengemeinschaft uneinig immobilie` · `teilungsversteigerung vermeiden`
- **Zielseite:** `haus-verkaufen.html` (FAQ-Abschnitt), später ein eigener Ratgeberbeitrag

### Cluster C — Motivsuche: „an wen verkaufen“ *(die eigentliche Nische)*

Wenig Volumen, aber fast keine Konkurrenz und maximale Passung.

- `haus verkaufen ohne dass mieter rausfliegen`
- `käufer der mieter übernimmt` · `haus verkaufen mieter schützen`
- `immobilie sozial verkaufen` · `haus an stiftung verkaufen`
- **Zielseite:** `haus-verkaufen.html`, Abschnitt „Was wir nicht tun“

### Cluster D — Wohnen und Berechtigung *(sekundär)*

- `wohnberechtigung einkommensgrenze köln` · `wohngemeinnützigkeit einkommensgrenze`
- `bezahlbare wohnung köln mülheim` · `günstige wohnung kalk`
- **Zielseite:** `wohnen.html` — der Orientierungsrechner ist hier der Anker: eine echte Funktion,
  die es sonst kaum gibt, und ein natürlicher Grund zu verlinken.

### Cluster E — Marke und Einordnung *(entsteht von selbst)*

- `heimat leben köln` · `heimat leben stiftung`
- `wohngemeinnützige stiftung köln` · `gemeinnützige stiftung wohnraum nrw`
- **Zielseite:** `index.html`, `vorhaben.html`, `ueber-uns.html`

---

## 3. Seitenarchitektur und Zuordnung

Flach, sechs sichtbare Seiten plus Rechtstexte. Jede Seite hat **genau eine** Absicht — keine zwei
Seiten konkurrieren um dasselbe Thema.

| URL | Absicht | Cluster | H1 |
|---|---|---|---|
| `/index.html` | Einordnung, Weiche zu den zwei Zielgruppen | E | Häuser, die bleiben, was sie sind. |
| `/haus-verkaufen.html` | **Conversion** | A, B, C | Ihr Haus verkaufen — an jemanden, bei dem es bleibt, was es ist. |
| `/wohnen.html` | Information, Vormerkung | D | Wohnen bei Heimat Leben |
| `/vorhaben.html` | Vertrauen, Einordnung | E | Wohnraum als Zweck, nicht als Anlage. |
| `/ueber-uns.html` | Vertrauen, Personen | E | Zwei Familien, ein Vorhaben. |
| `/kontakt.html` | Conversion | A, B | Sprechen Sie uns an. |

**Interne Verlinkung:** Jede Seite verweist mit beschreibendem Ankertext auf
`haus-verkaufen.html` — nie „hier klicken“, sondern „Für Eigentümer und Erbengemeinschaften“,
„Objekt anbieten“. Das ist gleichzeitig Zugänglichkeit und Rangsignal.

---

## 4. Was zum Start bereits eingebaut ist

- **Ein `<h1>` pro Seite**, Überschriftenhierarchie ohne Sprünge, semantisches HTML
  (`header`, `nav`, `main`, `section`, `footer`).
- **Title 35–56 Zeichen, Description 139–155 Zeichen** — jede Seite eigenständig, keine Duplikate,
  jeweils mit Ortsbezug.
- **Canonical-URL** auf jeder Seite.
- **Open Graph und Twitter Card** für Vorschaubilder beim Teilen.
- **Strukturierte Daten (JSON-LD):**
  - `NGO` auf jeder Seite, mit `areaServed` für elf Orte und Stadtteile — das ist das
    Lokalsignal, das eine Seite ohne Ladengeschäft überhaupt geben kann.
  - `FAQPage` auf `haus-verkaufen.html` mit sieben echten Fragen; Chance auf erweiterte Darstellung
    in den Suchergebnissen.
- **`sitemap.xml`** mit Prioritäten und **`robots.txt`** mit Sitemap-Verweis.
- **Ortsnamen im Fließtext und in Überschriften**, nicht als Aufzählungsteppich: Mülheim,
  Buchforst, Buchheim, Höhenhaus, Kalk, Humboldt-Gremberg, Vingst, Höhenberg, Ostheim, Porz,
  Ensen, Westhoven, Urbach, Eil, Wahn, Zündorf, Dellbrück, Holweide, Dünnwald, Flittard,
  Stammheim, Brück, Merheim, Leverkusen, Bergisch Gladbach, Rösrath, Overath, Lohmar, Troisdorf,
  Niederkassel, Sankt Augustin, Siegburg.
- **Ladezeit:** keine externen Requests, keine Bibliothek, ein Stylesheet, Schriften lokal. Das
  ist der einfachste Weg zu guten Core-Web-Vitals-Werten — und zugleich der datenschutzkonforme.
- **Zugänglichkeit als Rangfaktor-Nachbar:** Skip-Link, sichtbarer Fokus, Kontraste,
  Tastaturbedienbarkeit, `aria-current` in der Navigation.

---

## 5. Ausbau nach dem Start — in dieser Reihenfolge

### Stufe 1 — Ortsseiten *(sobald die Texte stehen)*

Je eine eigene Seite für die drei bis fünf wichtigsten Suchräume, zum Beispiel
`/haus-verkaufen-koeln-muelheim.html`, `/haus-verkaufen-koeln-kalk.html`,
`/haus-verkaufen-koeln-porz.html`.

**Nur mit echtem, ortsspezifischem Inhalt** — Baustruktur des Viertels, typische Objekte,
Verkehrsanbindung, konkrete Straßenzüge, warum genau dort. Dieselbe Seite mit ausgetauschtem
Ortsnamen ist Doorway-Spam und schadet mehr, als sie bringt. **Lieber drei gute Ortsseiten als
zwölf leere.**

### Stufe 2 — Ratgeberinhalte für Cluster B

Zwei bis drei ausführliche Beiträge, die eine echte Frage vollständig beantworten:

- „Geerbtes Mehrfamilienhaus verkaufen — der Ablauf in einer Erbengemeinschaft“
- „Was passiert mit den Mietern, wenn das Haus verkauft wird?“ (§ 566 BGB, verständlich erklärt)
- „Teilungsversteigerung vermeiden — welche Wege es gibt“

Diese Texte sind zugleich das Material, mit dem man am Telefon Vertrauen aufbaut. Doppelter Nutzen.

### Stufe 3 — Lokale Signale außerhalb der eigenen Seite

- **Google-Unternehmensprofil**, sobald eine Adresse feststeht — der stärkste einzelne Hebel für
  lokale Sichtbarkeit.
- Eintrag bei **OpenStreetMap**, im Verzeichnis der Stadt Köln und bei Quartiersinitiativen.
- **Verweise von Quartiersmanagement, Bürgerzentren, Kirchengemeinden, lokaler Presse.** Wenige,
  aber echte lokale Verlinkungen wiegen hier mehr als jedes Verzeichnis.
- Kein Linkkauf, keine Verzeichnis-Massenanmeldung. Bei einer gemeinnützigen Stiftung ist der
  Reputationsschaden größer als jeder Rangvorteil.

### Stufe 4 — Nach der Anerkennung

- Impressum ergänzen (Rechtsform, Vertretung, Aufsichtsbehörde) — auch ein Vertrauenssignal.
- JSON-LD von `NGO` auf die anerkannte Stiftung umstellen, `foundingDate` ergänzen.
- Erst dann: Spenden- und Zustiftungsseite.
- Wirkungsbericht als eigene Seite — jährlich aktualisierter, einzigartiger Inhalt, der ganz
  nebenbei zeigt, dass die Seite lebt.

---

## 6. Messen — ohne Tracking, ohne Cookie-Banner

Die Seite setzt bewusst kein Analysewerkzeug ein. Gemessen wird trotzdem:

| Werkzeug | Was es zeigt | Einwilligung nötig? |
|---|---|---|
| **Google Search Console** | Suchanfragen, Klicks, Positionen, Indexierungsprobleme | Nein — kein Skript auf der Seite, nur Domain-Verifizierung |
| **Bing Webmaster Tools** | dasselbe für Bing und Copilot | Nein |
| **Server-Logfiles** | Aufrufe, Herkunft, Fehlerseiten | Nein, bei anonymisierter Auswertung |
| **Anrufe und Formulare** | die einzige Zahl, die wirklich zählt | — |

**Die Kennzahl, auf die es ankommt:** Wie viele Eigentümergespräche sind aus der Website entstanden?
Alles andere ist Vorstufe. Ein Notizbuch neben dem Telefon reicht als Werkzeug.

Wenn später doch Statistik gewünscht ist: ein cookiefreies, serverseitiges Werkzeug in EU-Hosting.
Solange nichts auf dem Endgerät gespeichert oder ausgelesen wird, greift § 25 TDDDG nicht — und es
bleibt bei „kein Banner“.

---

## 7. Was wir bewusst nicht tun

- **Keine Suchbegriffe im Meta-Keywords-Tag.** Wird seit Jahren ignoriert.
- **Kein Keyword-Stuffing.** Ortsnamen stehen dort, wo sie inhaltlich hingehören.
- **Keine Doorway-Seiten**, kein automatisch erzeugter Ortsteil-Teppich.
- **Keine gekauften Links, keine Linktausch-Netzwerke.**
- **Kein KI-Textteppich.** Bei dieser Zielgruppe entscheidet ein einziger glaubwürdiger Absatz mehr
  als zwanzig generische.
- **Das Mietvorrecht der Familie taucht in keinem Titel, keiner Description und keiner Überschrift
  auf.** Es ist keine Werbebotschaft, und nach außen könnte es den Eindruck erwecken, die Stiftung
  diene einem abgeschlossenen Personenkreis — genau der Ausschlussgrund des § 52 Abs. 1 S. 2 AO.

---

## 8. Checkliste vor dem Livegang

- [ ] Domain steht; alle Vorkommen von `heimat-leben.koeln` in `gen`-Ausgabe, `sitemap.xml`,
      `robots.txt` und den Canonicals ersetzt
- [ ] Alle `[PLATZHALTER: …]` ersetzt oder bewusst entfernt (`grep -r PLATZHALTER website/`)
- [ ] Impressum und Datenschutzerklärung anwaltlich geprüft
- [ ] Schriftdateien in `assets/fonts/` abgelegt oder die `@font-face`-Blöcke entfernt
- [ ] OG-Bild `assets/bilder/og-heimat-leben.jpg` erstellt (1200 × 630)
- [ ] Favicon ergänzt
- [ ] Strukturierte Daten im Rich-Results-Test geprüft
- [ ] Search Console und Bing Webmaster Tools eingerichtet, Sitemap eingereicht
- [ ] HTTPS erzwungen, `www` auf die kanonische Variante weitergeleitet
- [ ] 404-Seite vorhanden
- [ ] Formularendpunkt eingerichtet und getestet, inklusive Bestätigungsseite
- [ ] Regelbedarfswert im Orientierungsrechner geprüft und Stand ausgewiesen
- [ ] Auf einem Telefon gegengelesen — dort kommt der größere Teil der Besucher an
