# Design- und Animationsstufe — Umsetzungsnotizen

Umsetzung von [`DESIGN-UPGRADE-PROMPT.md`](./DESIGN-UPGRADE-PROMPT.md). Alle fünf Schritte der
dortigen Reihenfolge sind erledigt; die Trainingslogik in `src/domain/` ist unverändert.

## Was sich geändert hat

### 1. Bewegungsdarstellung

- `src/ui/animations.ts` hat ein neues Keyframe-Modell: jedes Keyframe trägt **eigene Dauer und
  eigene Easing-Kurve** (`linear`, `accelerate`, `decelerate`, `smooth`, `impact`). Ein Jab
  beschleunigt nach vorn, trifft und driftet zurück, statt zwischen zwei Posen zu pendeln.
- Alle 24 Bewegungen haben **mindestens 6 Keyframes** (vorher: 16 × 2, 5 × 3, 3 × 4).
- Die Pose kennt zusätzlich eine **Blickrichtung** (`gaze`), die Animation kennt Faust- vs. offene
  Hand, den Joint für die **Bewegungsspur** und das Standbild für Reduce Motion.
- `MovementVisual` läuft komplett über **Reanimated 4 Worklets**: eine `useSharedValue`-Uhr,
  `useDerivedValue` für die Pose, `useAnimatedProps` auf `Animated.createAnimatedComponent(Path)`.
  Kein `requestAnimationFrame` und kein `setState` mehr im Frameloop — nachweisbar per Suche nach
  `requestAnimationFrame` in `src/ui/` (null Treffer).
- Die Figur hat Volumen (Oberschenkel dicker als Unterarm), sichtbare Gelenke, einen Bodenschatten
  der mit der Sprunghöhe schrumpft und ausblendet, und bei Schlägen eine ausblendende Faustspur.
- Die Animation **pausiert im Hintergrund** (`AppState`) und friert bei aktivem Reduce Motion auf
  einer Standpose mit Textbeschreibung ein.

### 2. Runner

- `TimerRing`: Fortschrittsring um die Ziffern, Farbe nach Phase, mit weichem Übergang zwischen
  Vorbereitung / Arbeit / Pause. Der Ring gleitet über die Sekunde, statt im Sekundentakt zu
  springen.
- Die letzten drei Sekunden schlagen einmal pro Sekunde sichtbar (Halo + Ziffernskalierung),
  ausgelöst vom selben `remaining`-Wert wie die Vibration.
- Satzfortschritt als Punktreihe (`SetDots`), Überschrift gleitet bei jedem Phasenwechsel ein.
- Alle Bedienelemente tragen `accessibilityRole`, `accessibilityLabel` und, wo sinnvoll,
  `accessibilityHint`.

### 3. Körperkarte

- 40 Rechtecke und Ellipsen sind durch eine gezeichnete Silhouette mit Muskelgruppen als
  **SVG-Pfaden** ersetzt (an der Mittelachse gespiegelt, damit jede Gruppe eine tippbare Einheit
  bleibt).
- Volumenänderungen **blenden über**, statt hart umzuspringen.
- **Tippbar**: Muskel antippen zeigt harte Sätze, Bewertung und die Übungen dieser Woche, die ihn
  belastet haben (`useMuscleContributions`).
- Die Skala ist als **Legende** gezeichnet und kommt aus `OPTIMAL_WEEKLY_SETS` statt aus der zuvor
  hart verdrahteten `12`.
- Vorder- und Rückseite sind eine Figur mit Umschalter und Übergang.

### 4. Kalender und Statistik

- Montags ausgerichtetes Raster mit Wochentags- und Monatsbeschriftung, heutiger Tag markiert.
- Tag antippen zeigt die Einheiten dieses Tages; Ruhetage haben einen eigenen Punkt und stehen in
  der Legende.
- `TrendChart`: acht Wochen als Balken, umschaltbar zwischen Einheiten, aktiver Zeit und Kalorien,
  mit Vergleich zur Vorwoche im Klartext.

### 5. Grundlagen

- `textFaint` ging von **3.32:1 auf 5.76:1** gegen den Hintergrund.
  `src/ui/__tests__/contrast.test.ts` bricht, sobald eine Textfarbe unter AA fällt.
- **Inter** (SIL Open Font License, `assets/fonts/OFL.txt`) wird über `expo-font` geladen, in vier
  Schnitten. Alle Timer, Zähler und Statistikwerte nutzen Tabellenziffern.
- App-Icon, adaptives Icon, Splash-Marke und Favicon werden von `scripts/make-assets.js`
  **selbst erzeugt** (`npm run assets`) — kein zugekauftes oder fremdes Bildmaterial. Das Motiv ist
  die Guard-Pose aus `animations.ts` in einem offenen Timer-Ring.
- Karten haben Tiefe (`elevation`), Buttons eine Mindesthöhe von 48 px.
- Dynamische Schriftgrößen sind dort gedeckelt (`maxFontSizeMultiplier`), wo unbegrenztes Wachstum
  Information aus dem Bild schieben würde: Uhr, Kalenderraster, Diagrammachsen.

## Zwei Plattform-Eigenheiten, über die wir gestolpert sind

Beide sind im Code kommentiert, damit sie nicht versehentlich zurückgebaut werden:

1. **`stroke`/`fill` überleben den animated-props-Pfad nicht überall.** Ein Farbstring in
   `useAnimatedProps` wurde beim ersten Rendern gesetzt und danach nie wieder aktualisiert — der
   Ring blieb in der Farbe der Vorbereitungsphase. Numerische Props (`strokeDashoffset`, `opacity`,
   `fillOpacity`) funktionieren dagegen zuverlässig. Deshalb werden Ring und Muskelplatten doppelt
   gezeichnet und über die Deckkraft übergeblendet.
2. **`<G>` mit Accessibility-Props wird im Web zu einem `<button>` im SVG.** Der Browser wirft den
   ganzen Teilbaum weg — die Muskelpfade waren unsichtbar. `G` bekommt jetzt nur `onPress`; die
   gesprochene Beschreibung der Karte hängt am umgebenden `View`.

## Abnahme

| Kriterium | Ergebnis |
|---|---|
| `npm test` | 96 Tests grün (77 bestehende + 19 neue für Keyframes, Interpolation und Kontrast) |
| `npm run typecheck` | sauber |
| `npx expo export --platform ios` | baut fehlerfrei, alle vier Inter-Schnitte im Bundle |
| ≥ 6 Keyframes je Bewegung | erzwungen in `src/ui/__tests__/animations.test.ts`, inklusive Abgleich gegen die `MovementAnimationId`-Union in `src/domain/types.ts` |
| Kein `requestAnimationFrame` in `src/ui/` | null Treffer |
| Alle Textfarben ≥ 4.5:1 | erzwungen in `src/ui/__tests__/contrast.test.ts` |
| Null Konsolenfehler im Web | bestätigt auf `/`, `/plan`, `/progress`, `/nutrition`, `/settings`, `/builder`, `/log/add`, `/exercise/box_jab` und im Runner |
| Screenshots vorher/nachher | `docs/screenshots/before/` und `docs/screenshots/after/` (inklusive Plan und Ernährung aus dem zweiten Durchgang) |

Die Screenshots stammen aus dem Web-Export mit identischem Seed-Datensatz (fünf Wochen Verlauf),
einmal gegen den Ausgangsstand und einmal gegen diesen Stand.

## Zweiter Durchgang: die Screens, die der Auftrag nicht nennt

Der Auftrag deckt Runner, Körperkarte, Kalender und die Grundlagen ab. Die übrigen Screens hatten
danach sichtbare Lücken — die sind jetzt geschlossen.

### Heute

- **Die Hauptaktion liegt nicht mehr unter der Falz.** „Training starten“ stand am Ende einer Karte
  mit sieben Übungszeilen und war auf einem 400 × 860-Viewport nur nach Scrollen erreichbar. Jetzt
  sitzt sie in einer fixierten Leiste am unteren Rand, daneben das Überspringen als Icon.
- **`SessionTimeline`**: der Aufbau der Einheit als ein Balken — Arbeitsblöcke in der Sportfarbe,
  Pausen gedämpft. Die drei Zahlen darunter (Arbeit / Pause / gesamt) werden aus derselben
  gerundeten Gesamtzeit abgeleitet, damit sie auf dem Bildschirm auch wirklich aufgehen.
- **`WeekStrip`**: Montag bis Sonntag als Reihe — erledigt, Ruhetag, heute, geplant. Beantwortet
  „wo stehe ich in der Woche“ ohne Tabwechsel.
- Übungszeilen zeigen die zwei Hauptmuskeln und ein Chevron, damit man sieht, dass sie zur
  Übungsseite führen.

### Plan

- **`MilestonePath`**: die vier Meilensteine hängen an einer senkrechten Schiene mit Knoten für
  erledigt (Haken), aktuell (Ring in der Sportfarbe) und kommend (ausgegraute Nummer). Vier gleich
  aussehende Karten sagten „hier sind vier Dinge“; der Pfad sagt „hier stehst du“.
- Der Fortschrittsbalken zum nächsten Meilenstein war bei Übererfüllung stumm auf 100 % gekappt.
  Jetzt steht die Zahl daneben (`8/6`) und der Balken wird grün, sobald der Aufstieg ansteht.

### Ernährung

- **`MacroRing`**: ein Ring statt drei unverbundener Balken. Die Proportion liest das Auge, die
  Gramm stehen daneben, das Tagesziel in der Mitte. Grundumsatz, Erhalt und der
  Trainingsverbrauch stehen jetzt als Kacheln darunter statt in einem Fließtext.

### Erster Start

- Ohne aktiven Plan führt der Heute-Screen mit einem Satz und einem Knopf zur Sportartauswahl,
  statt eine nackte Zeile Text zu zeigen.
- Der Fortschritt-Screen erklärt bei null Einheiten, wie er sich füllt, und bietet direkt das
  Nachtragen an. Das Verlaufsdiagramm sagt „noch nichts zu zeigen“, statt acht leere Balken zu
  zeichnen.

## Dritter Durchgang: die beiden Formularstrecken

Builder und Nachtragen waren funktional vollständig, aber ungestaltet: zwei Bildschirme voller
Eingabefelder ohne Fortschritt, ohne Rückmeldung und mit je eigenen, unterschiedlich großen
Steppern.

- **Ein Stepper für beide.** `Stepper` in `primitives.tsx` ersetzt die zwei hausgemachten
  Varianten: 44-px-Ziele, Tabellenziffern, deaktivierter Minus-Knopf am Minimum, Labels für den
  Screenreader.
- **Nachtragen** beginnt jetzt mit einer Karte, die live zeigt, was gespeichert würde — Datum,
  Einheit, Sätze, Dauer und geschätzte Kalorien. Die Datumsleiste markiert Tage, für die schon
  etwas erfasst ist, und warnt beim Doppeleintrag. Die 19 Satzzeilen sind zu einer Karte je Übung
  gruppiert, mit „Auf Ziel“ und „Nicht gemacht“ als Abkürzung; nicht gemachte Sätze werden
  gedimmt. Speichern und Abbrechen sitzen in einer festen Leiste, Speichern bleibt gesperrt,
  solange kein einziger Satz steht.
- **Builder** führt über drei sichtbare Schritte (Plan → Übungen → Speichern). Die Übungsauswahl
  hat Filter nach Körperregion und zeigt je Übung die Hauptmuskeln sowie zwei Badges („ohne Gerät“
  / „braucht Ausrüstung“ und die Messgröße). Jede Übungskarte fasst ihre Einstellung in einer Zeile
  zusammen (`3 × 10 Wdh. · 60 s Pause`), und die feste Leiste unten zeigt dauerhaft Planname,
  Anzahl der Einheiten und die aus dem echten Timeline-Builder berechnete Dauer.
- Ohne Übung zeigt der Builder einen Leerzustand mit Erklärung statt nur eines Knopfes.

## Bewusste Entscheidungen

- **Kein Skia.** Reanimated 4 + `react-native-svg` reichen für 60 fps auf dem UI-Thread; Expo Go
  läuft damit weiter.
- **Der Fortschrittsring füllt sich, statt sich zu leeren.** Der Ring zeigt den erledigten Anteil
  des Schritts — die verbleibende Zeit steht groß in der Mitte, doppelt kodiert.
- **`scale = OPTIMAL_WEEKLY_SETS` (16) statt 12** als Vollausschlag der Körperkarte, damit die
  Farbskala dieselbe Zahl benutzt, die die Domänenlogik als Zielbereich kennt.
