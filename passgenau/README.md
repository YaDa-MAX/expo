# PassGenau

Eine kostenfreie App für Endnutzer: Du trägst dein Equipment ein, die App zeigt dir, **was
zusammenpasst** — und **was du dazukaufen kannst**, ohne dass es kollidiert.

Vier Themenwelten:

| Themenwelt | Wonach geprüft wird |
| --- | --- |
| 📷 Kamera & Objektive | Bajonett, Bildkreis, Filtergewinde, Kartenslot, Blitzschuh, Akkutyp, Stativtraglast |
| 🖥️ PC-Komponenten | Sockel, Speichertyp und -takt, Formfaktor, Kühlerhöhe und Radiator, Kartenlänge, Watt und Stecker, M.2/SATA |
| ⌚ Uhren & Klamotten | Bandanstoß und Bandsystem, Stilniveau, Lederton, Saison |
| 🔧 Werkzeug | Akkusystem und Spannung, Werkzeugaufnahme, Sägeblattmaß und Bohrung, Antriebsvierkant |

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
src/catalog/    Der eingebaute Markt: 154 kuratierte Einträge, plus Suche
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

## Tests

```bash
npm test          # 118 Tests: Engine, Regeln je Themenwelt, Katalogintegrität, Suche
npm run typecheck
```

Die Katalogtests halten die Daten sauber: eindeutige IDs, nur deklarierte Kategorien, alle
Pflichtfelder gefüllt, und Auswahlwerte, die es in den Eingabemasken wirklich gibt.

## Zur Genauigkeit

Der Katalog ist von Hand gepflegt und deckt gängige Geräte ab, nicht den ganzen Markt. Preise sind
grobe Straßenpreise zur Einordnung, keine Angebote. Vor einem Kauf lohnt der Blick in die
Herstellerangaben — besonders bei Maßen im Millimeterbereich. Fehlt etwas, lässt es sich über
„Equipment hinzufügen → Selbst eintragen" mit seinen Eckdaten ergänzen; die Regeln greifen dann
genauso.
