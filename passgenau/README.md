# PassGenau

Eine kostenfreie App für Endnutzer: Du trägst dein Equipment ein, die App zeigt dir, **was
zusammenpasst** — und **was du dazukaufen kannst**, ohne dass es kollidiert.

Vier Themenwelten:

| Themenwelt            | Wonach geprüft wird                                                                                         |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| 📷 Kamera & Objektive | Bajonett, Bildkreis, Filtergewinde, Kartenslot, Blitzschuh, Akkutyp, Stativtraglast                         |
| 🖥️ PC-Komponenten     | Sockel, Speichertyp und -takt, Formfaktor, Kühlerhöhe und Radiator, Kartenlänge, Watt und Stecker, M.2/SATA |
| ⌚ Uhren & Klamotten  | Bandanstoß und Bandsystem, Stilniveau, Stilwelt, Lederton, Saison                                           |
| 🔧 Werkzeug           | Akkusystem und Spannung, Werkzeugaufnahme, Sägeblatt- und Scheibenmaß, Bohrung, Antriebsvierkant            |

Der Katalog bildet den frei zugänglichen Markt ab und markiert jeden Eintrag mit seiner Verfügbarkeit:
**neu im Handel**, **Auslaufmodell** (Restbestände und Reseller) oder **Gebrauchtmarkt**. Im Markt lässt
sich das auf „nur neu im Handel" einschränken.

## Neuheiten

Was frisch in den Katalog kommt, trägt für 21 Tage die Markierung **„neu!"** und steht im eigenen Reiter
**Neuheiten** — zusammen mit einem Artikel, der die Neuzugänge in ihre Themenwelt einordnet. Die Frage,
die so ein Artikel beantwortet, ist nicht „was ist neu", sondern „was heißt das für jemanden, der in dieser
Themenwelt schon etwas besitzt": passt es an ein vorhandenes Bajonett, ist es derselbe Sockel, braucht es
ein anderes Akkusystem.

Die Frische hängt an `addedOn`, dem Tag der Aufnahme in den Katalog — nicht am Erscheinungsjahr des Geräts.
Der Grundbestand trägt bewusst kein Datum: sonst wäre am ersten Tag alles neu und die Rubrik wertlos. Die
Markierung verschwindet danach von selbst, ohne dass jemand aufräumen muss.

Kleidung lässt sich nicht vollständig katalogisieren — dafür ist der Markt zu groß und zu schnelllebig.
Abgebildet ist deshalb das Prinzip: Uhren und Bänder mit ihren harten Maßen, dazu Kleidungs-Archetypen
quer durch neun Stilwelten (Business, Smart Casual, Minimal, Streetwear, Workwear, Vintage, Outdoor,
Sport, Techwear). Benachbarte Stilwelten mischen sich kommentarlos, entfernte bekommen einen Hinweis.

## Kostenfrei — und warum das so bleibt

Es gibt keinen Server, kein Konto, keine Anmeldung und keine Netzwerkanfrage. Der Bestand liegt
über `AsyncStorage` auf dem Gerät, der Marktkatalog ist in die App eingebaut. Damit entstehen keine
laufenden Kosten, die jemand tragen müsste — und keine Daten, die irgendwohin abfließen könnten.

## Starten

```bash
cd passgenau
npm install
npx expo start          # iOS, Android und Web aus einem Projekt
```

Nur im Browser: `npm run web`. Statisches Web-Bundle bauen: `npm run export:web` (landet in `dist/`).

## Aufbau

```
src/domain/     Datenmodell, Kategorien mit Eingabefeldern und die Regeln je Themenwelt
src/engine/     Regelauswertung (assess) und Kaufvorschläge (suggest) — kennt keine Domäne
src/catalog/    Der eingebaute Markt: kuratierte Einträge, Validierung und Suche
src/catalog/generated/  Was der tägliche Katalog-Agent ergänzt hat (maschinengeschrieben)
tools/catalog-agent/    Der tägliche Agent: Spezifikation, Lauf, Zusammenführung, Prüfung, Trockenlauf
src/news/       Rubrik Neuheiten: Artikel, Validierung, generierte Beiträge
src/store/      Bestand auf dem Gerät
src/ui/         Gemeinsame Bausteine, Theme für hell und dunkel
app/            Routen (expo-router): Equipment, Kompatibilität, Markt, Info
```

Die Engine weiß nichts über Kameras, PCs, Uhren oder Bohrmaschinen. Sie kennt nur `Gear` — ein Ding
mit einer Kategorie und einer Sammlung von Eigenschaften — und `Rule`s, die zwei davon vergleichen.

Eine Regel bekommt die beiden Teile immer in der Reihenfolge, die sie in `between` deklariert, und
gibt entweder `null` zurück (nicht zuständig) oder ein Urteil mit Begründung und nächstem Schritt:

```ts
const socketRule: Rule = {
  id: 'pc.socket',
  domain: 'pc',
  aspect: 'Sockel',
  kind: 'fit',
  between: ['cpu', 'motherboard'],
  check(cpu, board) {
    const cpuSocket = str(cpu, 'socket');
    const boardSocket = str(board, 'socket');
    if (!cpuSocket || !boardSocket) return null;
    return cpuSocket === boardSocket
      ? { verdict: 'compatible', message: `Beide nutzen Sockel ${cpuSocket}.` }
      : {
          verdict: 'incompatible',
          message: `Die CPU sitzt auf ${cpuSocket}, das Mainboard auf ${boardSocket}.`,
          hint: `Für diese CPU brauchst du ein Mainboard mit Sockel ${cpuSocket}.`,
        };
  },
};
```

`kind: 'fit'` steht für harte Fakten, `kind: 'style'` für Geschmack — die Oberfläche kennzeichnet
Letzteres als Stilhinweis.

### Eine Themenwelt ergänzen

1. Neue Datei in `src/domain/` mit Kategorien (inklusive Eingabefeldern) und Regeln.
2. In `src/domain/index.ts` in `domains` eintragen.
3. Katalogdatei in `src/catalog/` anlegen und in `src/catalog/index.ts` anhängen.

Engine und Oberfläche müssen dafür nicht angefasst werden.

### Kaufvorschläge

`suggest()` prüft jeden Katalogeintrag gegen den gesamten Bestand derselben Themenwelt und wirft
alles weg, was kollidiert. Was übrig bleibt, wird einsortiert:

- **Erweiterung** — eine Kategorie, die du noch nicht hast, und mindestens eine Regel verbindet sie
  mit deinem Setup.
- **Upgrade** — deutlich stärker als das, was du in dieser Kategorie besitzt.
- **Alternative** — etwa gleichwertig.
- **Ersatz** — bezieht sich auf ein Teil, das in deinem Setup ohnehin nicht funktioniert.

Schlechteres wird nicht vorgeschlagen, und als Bezugspunkt dient bevorzugt ein Teil, das in deinem
Setup wirklich läuft.

## Der tägliche Katalog-Agent

Ein GitHub-Actions-Workflow (`.github/workflows/passgenau-catalog.yml`) startet einmal täglich einen
KI-Agenten, der reihum eine Themenwelt übernimmt. Der Ablauf ist vollautomatisch — es gibt keinen
manuellen Schritt:

1. **Spezifikation erzeugen** — `tools/catalog-agent/brief.ts` leitet aus den Domänen-Definitionen ab,
   welche Kategorien es gibt, welche Eigenschaften Pflicht sind und welche Werte erlaubt sind. Die
   Anweisung an das Modell ist damit immer synchron mit dem Code; es gibt keine zweite Kopie des Schemas.
2. **Recherchieren** — der Agent (Claude mit der Websuche als Server-Tool) sucht Geräte, die am Markt
   erhältlich sind und im Katalog fehlen, und belegt jede Angabe mit einer Quelle.
3. **Vorschlagen und korrigieren** — der Agent übergibt seine Einträge an ein Werkzeug, das sie sofort
   validiert und die Fehler zurückgibt. Ein abgelehnter Eintrag kann im selben Lauf korrigiert werden.
   Deshalb ist `attributes` im Werkzeug-Schema bewusst offen: welche Schlüssel gültig sind, hängt an der
   Kategorie — das kann JSON Schema nicht ausdrücken, die Validierung schon.
4. **Einordnen** — gab es Neuzugänge, schreibt der Agent dazu einen Artikel und übergibt ihn einem
   zweiten Werkzeug. Themenwelt, Datum und Herkunft setzt der Lauf, nicht das Modell: ein Artikel kann so
   nicht in der falschen Welt landen oder rückdatiert werden. Er darf sich außerdem nur auf Einträge
   beziehen, die in diesem Lauf tatsächlich angenommen wurden.
5. **Absichern** — nach dem Lauf prüft die CI `catalog:check`, `typecheck` und die komplette Testsuite.
   Erst wenn alles grün ist, werden `src/catalog/generated/entries.json` und
   `src/news/generated/articles.json` committet.

Die App behandelt diese Datei als nicht vertrauenswürdige Eingabe: beim Laden wird jeder Eintrag erneut
validiert, ungültige fliegen raus. Ein kaputter Agentenlauf kann die App also nicht beschädigen. Kuratierte
Einträge haben immer Vorrang — eine bestehende id wird nie überschrieben.

```bash
npm run catalog:update -- --dry-run          # Probelauf, schreibt nichts
npm run catalog:update -- --domain=tools --max=5
npm run catalog:check                        # validiert die generierte Datei
npm run catalog:simulate                     # kompletter Lauf ohne Schlüssel und ohne Token
```

### Ohne Schlüssel prüfen, ob die Kette trägt

`catalog:simulate` spielt einen Tageslauf durch, bei dem nur das Modell gescriptet ist. Alles danach —
Spezifikation, Werkzeuge, Validierung, Zusammenführen, Schreiben — ist derselbe Code, den der Workflow
ausführt; das Skript ruft dieselbe `runPipeline` auf wie das CLI.

Das gescriptete Modell macht dabei absichtlich die Fehler, die ein echtes Modell macht: es erfindet einen
Auswahlwert, hängt ein Feld an, das keine Regel liest, vergisst eine Pflichtangabe, schlägt eine vergebene
id vor und liefert zuerst einen Artikel, der nichts erklärt. Der Lauf zeigt deshalb nicht, dass ein Modell
es kann, sondern dass die Leitplanken greifen. Am Ende prüft das Skript sein eigenes Ergebnis und endet mit
Exit-Code 1, wenn eine Erwartung nicht erfüllt ist.

Die Daten sind erfunden und tragen die Marke „Simulat", damit ein Eintrag aus einem solchen Lauf nirgends
mit einem echten Produkt verwechselt werden kann. Standardmäßig wird in ein temporäres Verzeichnis
geschrieben; `--apply` schreibt in die echten generierten Dateien, um zu sehen, wie die App den Zulauf
darstellt — danach mit `git checkout` zurücksetzen.

Der Agent braucht `ANTHROPIC_API_KEY` — lokal als Umgebungsvariable, in CI als Repository-Secret. Ohne
Secret überspringt der Workflow den Agenten mit einem Hinweis, statt fehlzuschlagen. Zeitpläne greifen in
GitHub Actions nur auf dem Standard-Branch; auf einem Feature-Branch startet man den Lauf über
„Run workflow".

## Vorschauseite

`artifact/` baut eine einzelne, in sich geschlossene HTML-Seite, die die echte Engine und den echten
Katalog bündelt — man kann darauf ein Setup zusammenstellen und bekommt dieselben Urteile wie in der App.
Sie eignet sich zum Zeigen, ohne dass jemand etwas installieren muss.

```bash
npm run artifact:build      # → artifact/dist/passgenau.html
```

## Prüfen

```bash
npm run check     # Typen, Lint, Formatierung und Tests — dasselbe, was die CI fährt
```

Die Einzelschritte, falls nur einer gebraucht wird:

```bash
npm run typecheck
npm run lint          # oxlint mit oxlint-config-universe, wie im übrigen Repository
npm run format        # Prettier mit den Einstellungen des Repositories
npm test              # Engine, Regeln je Themenwelt, Katalogintegrität, Validierung, Suche, Agent-Schleife
```

Die Agenten-Schleife ist mit einem gestubbten Client getestet: Stempeln der Herkunft, Rückmeldung der
Validierungsfehler, Selbstkorrektur in der zweiten Runde, Tageslimit und das Fortsetzen eines von der
Websuche pausierten Zuges — alles ohne einen einzigen Token.

Die Katalogtests halten die Daten sauber: eindeutige IDs, nur deklarierte Kategorien, alle
Pflichtfelder gefüllt, und Auswahlwerte, die es in den Eingabemasken wirklich gibt. Der kuratierte
Katalog muss dieselbe Validierung bestehen wie der Agent — dafür gibt es einen eigenen Test.

## Zur Genauigkeit

Der Katalog deckt den verbreiteten Markt ab, aber nicht jedes Produkt. Preise sind grobe
Straßenpreise zur Einordnung, keine Angebote. Vor einem Kauf lohnt der Blick in die
Herstellerangaben — besonders bei Maßen im Millimeterbereich. Fehlt etwas, lässt es sich über
„Equipment hinzufügen → Selbst eintragen" mit seinen Eckdaten ergänzen; die Regeln greifen dann
genauso.
