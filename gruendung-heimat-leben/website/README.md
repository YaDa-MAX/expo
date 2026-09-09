# Website — Initiative Heimat Leben

Statische Website. Kein Build, kein Framework, keine Abhängigkeiten: Die Dateien lassen sich so,
wie sie sind, auf jeden Webspace legen.

**Kein externer Request.** Keine Schriften von fremden Servern, keine Bibliotheken, kein Tracking,
keine Karten-Einbindung. Das ist zugleich die Grundlage der Datenschutzerklärung und der Grund,
warum kein Cookie-Banner nötig ist.

## Dateien

```
website/
├── index.html                            Start — Weiche zu den zwei Zielgruppen
├── haus-verkaufen.html                   Verkäuferseite (Hauptachse), FAQ mit FAQPage-Auszeichnung
├── haus-verkaufen-koeln-muelheim.html    Ortsseite Mülheim
├── haus-verkaufen-koeln-kalk.html        Ortsseite Kalk und Höhenberg
├── haus-verkaufen-koeln-porz.html        Ortsseite Porz
├── erbengemeinschaft-haus-verkaufen.html Ratgeber für Erbengemeinschaften (Article)
├── wohnen.html                           Mieterbereich: Grundinfos, Rechner, Vormerkung
├── vorhaben.html                         Zweck, Region, Ankaufsprofil, Förderinstrumente
├── ueber-uns.html                        Die Initiative, der Name, Stand der Gründung
├── kontakt.html                          Ansprechperson und Formular
├── impressum.html                        Entwurf nach § 5 DDG
├── datenschutz.html                      Entwurf nach Art. 13 DSGVO
├── 404.html                              führt auf die vier wichtigsten Seiten zurück
├── robots.txt
├── sitemap.xml
└── assets/
    ├── styles.css
    ├── favicon.svg         Giebel, senkrecht geteilt — zwei Familien, ein Haus
    ├── fonts/              leer — Schriftdateien hier ablegen
    └── bilder/
        └── og-heimat-leben.png   Vorschaubild fürs Teilen, 1200 × 630
```

Die 404-Seite steht bewusst **nicht** in der `sitemap.xml`. Der Webserver muss sie noch als
Fehlerseite eingerichtet bekommen (`ErrorDocument 404 /404.html` bei Apache,
`error_page 404 /404.html;` bei nginx).

## Vor dem Livegang

**1. Platzhalter ersetzen.** Alle markiert und auffindbar:

```
grep -rn "PLATZHALTER" website/
```

Sie erscheinen auf der Seite sichtbar umrandet — es ist praktisch unmöglich, einen zu übersehen.
Was zu füllen ist: Namen, ladungsfähige Anschrift, Telefon, E-Mail, Formular-Endpunkt,
Erreichbarkeit, Personenprofile, Bildnachweise, Fristen in der Datenschutzerklärung.

**2. Domain eintragen.** Derzeit steht überall `https://heimat-leben.koeln` — in den Canonicals,
im Open Graph, in `sitemap.xml` und `robots.txt`. Nach der Registrierung ersetzen.

**3. Schriften.** `assets/styles.css` erwartet zwei Dateien:

```
assets/fonts/newsreader-variable.woff2
assets/fonts/source-sans-3-variable.woff2
```

Beide Familien stehen unter der SIL Open Font License und dürfen selbst ausgeliefert werden.
Fehlen die Dateien, greift die Fallback-Kette und die Seite bleibt vollständig benutzbar — nur das
Schriftbild ist ein anderes. **Nicht** vom Google-Server laden: Das wäre eine Übermittlung der
IP-Adresse an einen Dritten und widerspricht der Datenschutzerklärung.

**4. Rechtstexte prüfen lassen.** `impressum.html` und `datenschutz.html` sind Entwürfe, die
abbilden, wie die Seite gebaut ist. Sie ersetzen keine anwaltliche Prüfung. Solange die Stiftung
nicht anerkannt ist, gehören die **natürlichen Personen** ins Impressum.

**5. Formular-Endpunkt.** Die beiden Formulare zeigen auf einen Platzhalter. Eine statische Seite
kann nichts entgegennehmen — nötig ist ein Endpunkt beim Hoster oder ein Dienst mit
Auftragsverarbeitungsvertrag und EU-Hosting. Alternative ohne jeden Dienst: die Formulare durch
eine Telefonnummer und eine `mailto:`-Adresse ersetzen; das spart die halbe Datenschutzerklärung.

**6. Orientierungsrechner.** In `wohnen.html` steht am Anfang des Skripts:

```js
var REGELBEDARF_STUFE_1 = 563;   // Euro im Monat — PLATZHALTER, jährlich prüfen
var STAND = "Platzhalter-Jahr";
```

Der Regelbedarf ändert sich jedes Jahr zum 1. Januar. **Wert und Rechenbasis** — monatlich oder
jährlich, netto oder brutto — vor der Veröffentlichung mit der Steuerberatung bestätigen und danach
jeden Januar nachziehen. Der Rechner läuft vollständig im Browser; es wird nichts übertragen.

## Inhaltliche Leitplanken

- **Die Verkäuferseite ist die Hauptachse.** Jede andere Seite verweist mit beschreibendem
  Ankertext dorthin.
- **Der Mieterbereich sagt ehrlich, dass es noch keine Wohnungen gibt.** Das ist kein Makel,
  sondern der Grund, warum man der Seite glaubt.
- **Kein Spendenbutton** vor der Feststellung nach § 60a AO.
- **Ortsseiten nur mit eigenem Inhalt.** Die drei bestehenden erzählen je etwas anderes —
  Stadtgeschichte, Bausubstanz, ein eigener heikler Punkt (Aufwertungsdruck in Mülheim, Aufteilung
  in Kalk, Fluglärm in Porz). Eine vierte Ortsseite lohnt erst, wenn es dort ebenfalls etwas
  Eigenes zu sagen gibt; eine Vorlage mit ausgetauschtem Ortsnamen schadet mehr, als sie bringt.
- **Der Ratgeber ist Orientierung, keine Rechtsberatung** — der Hinweis steht auf der Seite und
  sollte dort bleiben.
- **Das Mietvorrecht der Familie gehört nicht auf die Website.** Es steht in Satzung und
  Vergabeordnung. Nach außen zeigt der Zweck, nicht die Familie — siehe `../seo-konzept.md` § 7.

## Neu erzeugen

Die Seiten wurden aus gemeinsamen Bausteinen erzeugt, damit Kopf, Navigation und Fuß identisch
sind. Sie sind ab jetzt **normale HTML-Dateien und werden direkt bearbeitet**; ein Build-Schritt
existiert nicht und wird nicht gebraucht. Wer Kopf oder Fuß ändert, ändert sie in allen acht
Dateien — bei acht Dateien ist das billiger als jede Werkzeugkette.

## SEO

Siehe [`../seo-konzept.md`](../seo-konzept.md). Bereits eingebaut: eigenständige Titel und
Beschreibungen, Canonicals, Open Graph, JSON-LD (`NGO` auf allen Seiten, `FAQPage` auf der
Verkäuferseite), `sitemap.xml`, `robots.txt`, semantische Struktur, Ortsbezug im Fließtext, keine
externen Requests.
