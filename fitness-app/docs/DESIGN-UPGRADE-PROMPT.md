# Prompt für die nächste Code-Session: Design- und Animationsstufe

> Diese Datei ist als Ganzes in eine neue Session einfügbar. Sie beschreibt den gemessenen
> Ist-Zustand, die Anforderungen und die Abnahmekriterien.

---

## Auftrag

Hebe die bestehende Trainings-App **Iron Coach** auf Design-Niveau: hochwertige Visualisierungen und
flüssige Animationen. Die Trainingslogik ist fertig und getestet — sie wird **nicht** umgebaut.

**Repo:** `YaDa-MAX/expo`, Branch `claude/fitness-app-boxing-m3szem`, Projekt in `fitness-app/`
(eigenständiges Expo-Projekt außerhalb der pnpm-Workspaces des Monorepos).

```bash
cd fitness-app && npm install
npm test          # 77 Tests, müssen grün bleiben
npm run typecheck # muss sauber bleiben
npx expo start
```

---

## Gemessener Ist-Zustand

Nicht geraten — im Code nachgezählt:

| Bereich | Befund |
|---|---|
| Bewegungsanimationen | 24 Bewegungen, davon **16 mit nur 2 Keyframes** (Ping-Pong zwischen zwei Posen), 5 mit 3, 3 mit 4. `frameMs` zwischen 160 und 1000. |
| Render-Pfad der Figur | `MovementVisual` läuft über `requestAnimationFrame` + `setState`, **auf 30 fps gedrosselt**, komplett auf dem JS-Thread. |
| Reanimated | `react-native-reanimated@4.5.1` und `react-native-worklets` sind **installiert, aber nirgends verwendet**. Kein `useSharedValue`, kein `animatedProps`. |
| Körperkarte | `BodyMap` besteht aus **40 Rechtecken und Ellipsen**. Alle 20 Muskeln sind abgedeckt, aber keine anatomischen Pfade, keine Übergänge, nicht tippbar. |
| Timer | Reine Zahl in Monospace. Kein Fortschrittsring. |
| Kalender | 35 gleiche Quadrate ohne Wochentags- oder Monatsbeschriftung, ohne Interaktion. |
| Schrift | Keine Schrift geladen (`expo-font` nicht in Verwendung), überall System-Font. |
| Assets | `assets/` ist **leer** — kein App-Icon, kein Splash-Bild. |
| Kontrast | `textFaint #5B6672` auf `#0B0D10` = **3.32:1**, unter WCAG AA (4.5:1). `textMuted` 7.52:1 ✓, `accent` 4.97:1 ✓. |
| Screen-Renders | Der Runner rendert 1×/Sekunde neu (Sekundenzähler im Hook). Der 30-fps-Zyklus bleibt lokal in `MovementVisual`. |
| Übergänge | Keine Screen-Transitions, keine Phasenwechsel-Animation, kein Reduce-Motion-Handling. |

### Wichtige Korrektur zum Begriff „hochauflösend“

Alle Visualisierungen sind bereits **SVG und damit auflösungsunabhängig** — sie sind auf jedem
Display gestochen scharf. Das Problem ist **nicht die Pixeldichte, sondern die Detailtiefe und die
Bewegungsqualität**: eine Strichfigur aus sieben Linien und zwei Posen sieht auch in 4K wie eine
Strichfigur aus sieben Linien aus. Optimiere deshalb Form, Zwischenbilder und Timing — nicht
Auflösung.

---

## Anforderungen

### 1. Bewegungsdarstellung (höchste Priorität)

Die Bewegungsanzeige ist das Herz der App: Sie sagt dem Athleten während der Einheit, was er tut.

- **Bewegungsbogen statt Ping-Pong.** Jede Bewegung braucht mindestens **6 Keyframes** mit
  Ausholphase, Beschleunigung, Treffpunkt/Endposition und Rückweg. Ein Jab ist kein Hin und Her
  zwischen zwei Posen: Gewichtsverlagerung, Schulterrotation, Faustdrehung am Ende, Rückweg auf
  derselben Linie.
- **Timing pro Phase.** Aktuell ist jedes Keyframe gleich lang (`frameMs`). Ein Schlag ist auf dem
  Weg nach vorn schnell und kommt langsamer zurück — Keyframes brauchen **eigene Dauer und eigene
  Easing-Kurve**.
- **Figur mit Volumen.** Gliedmaßen mit variabler Stärke (Oberschenkel dicker als Unterarm),
  erkennbare Gelenke, Kopf mit Blickrichtung, Bodenschatten der sich mit der Sprunghöhe ändert.
  Optional Hände als Fäuste bei Boxbewegungen.
- **Bewegungsspur.** Bei Schlägen und Sprüngen eine kurze, ausblendende Spur der Faust bzw. der
  Hüfte — macht die Bewegungsrichtung ohne Text lesbar.
- **60 fps auf dem UI-Thread.** Umstellung auf **Reanimated 4 + Worklets** (beide bereits
  installiert): `useSharedValue` + `useDerivedValue` + `useAnimatedProps` auf
  `Animated.createAnimatedComponent(Path)` von `react-native-svg`. **Kein `setState` pro Frame
  mehr.** Die Animation darf nicht stocken, während JavaScript beschäftigt ist (Speichern,
  Navigation).
- **Kein Weiterlaufen im Hintergrund.** Animation pausieren, wenn die App inaktiv ist
  (`AppState`) — spart Akku während der Pause.

### 2. Körperkarte

- **Anatomische Pfade** statt 40 Rechtecken: erkennbare Silhouette mit Muskelgruppen als
  SVG-Pfaden (Brust, Latissimus, Trapez, Delta-Köpfe, Bauch, Quadrizeps, Beinbeuger, Waden …).
  Handgezeichnete Pfade sind ausdrücklich erlaubt — Ziel ist Wiedererkennbarkeit, nicht ein
  Anatomie-Atlas.
- **Animierte Farbübergänge**, wenn sich das Wochenvolumen ändert (kein harter Sprung).
- **Tippbar:** Muskel antippen → Name, harte Sätze diese Woche, Bewertung, welche Übungen ihn
  belastet haben.
- **Legende** mit der Skala (aktuell ist `scale = 12` hart verdrahtet und nirgends erklärt).
- Vorder-/Rückseite umschaltbar mit Übergang, statt zwei kleiner Figuren nebeneinander.

### 3. Runner-Oberfläche

- **Kreisförmiger Fortschrittsring** um den Timer, Farbe nach Phase (Vorbereitung / Arbeit /
  Pause), letzte 3 Sekunden mit deutlichem visuellem Puls (synchron zur bereits vorhandenen
  Vibration).
- **Phasenwechsel animiert:** Farbe, Beschriftung und Figur gleiten ineinander, statt hart zu
  springen.
- **Satzfortschritt als Punktreihe** („Satz 2 von 3“ auch visuell).
- Der Bildschirm muss auf Armlänge im Training lesbar bleiben: große Ziffern, hoher Kontrast,
  keine wichtige Information unterhalb der Falz.

### 4. Kalender und Statistik

- Wochentags- und Monatsbeschriftung am Kalender, Tag antippbar → Einheiten dieses Tages.
- Ruhetage klar von „nichts gemacht“ unterscheidbar (aktuell nur ein dünner Rahmen).
- Verlaufsdiagramm über die Wochen (Einheiten, aktive Zeit oder Kalorien) statt nur Zahlen-Kacheln.

### 5. Grundlagen: Typografie, Farbe, Assets

- **Kontrast reparieren:** `textFaint` auf mindestens 4.5:1 anheben (aktuell 3.32:1) oder nur noch
  für nicht-textliche Elemente verwenden.
- **Schrift:** eine kräftige Display-Schrift für Zahlen und Überschriften laden (`expo-font`,
  freie Lizenz, z. B. Inter oder Barlow) — oder bewusst beim System-Font bleiben und das im Code
  begründen. Tabellenziffern für alle Timer und Zähler.
- **App-Icon und Splash** in `assets/` erzeugen und in `app.json` eintragen (`assets/` ist leer).
- Karten mit Tiefe (Elevation/Schatten), einheitliche Radien, klare Hierarchie zwischen
  Primär- und Sekundäraktion.

### 6. Barrierefreiheit

- `AccessibilityInfo.isReduceMotionEnabled()` respektieren: bei aktivem Reduce Motion die
  Bewegungsanimation auf eine Standposition mit Textbeschreibung reduzieren.
- `accessibilityLabel` und `accessibilityRole` auf allen Bedienelementen des Runners.
- Dynamische Schriftgrößen dürfen das Layout nicht sprengen.

---

## Randbedingungen

- **Expo Go muss weiter funktionieren.** Das heißt: `react-native-svg` + `react-native-reanimated`
  ja, `@shopify/react-native-skia` **nein** (braucht einen Development Build). Wenn du Skia für
  deutlich bessere Ergebnisse für nötig hältst: **erst fragen**, nicht einfach einbauen.
- **Keine kostenpflichtigen Assets, keine urheberrechtlich geschützten Vorlagen.** Alle Figuren,
  Pfade und Icons selbst erzeugen oder frei lizenzierte Quellen (OFL/MIT) verwenden.
- **Die Domänenlogik in `src/domain/` bleibt unberührt.** Sie kennt weder React noch Storage. Wenn
  eine Design-Anforderung eine Datenänderung braucht (z. B. Keyframe-Dauer pro Pose), betrifft das
  `src/ui/animations.ts` und die Typen — nicht die Trainingslogik.
- **Deutschsprachige Oberfläche**, Code und Kommentare auf Englisch (wie bisher).
- Rot/Grün gilt weiter: bei neuer testbarer Logik zuerst der fehlschlagende Test.

---

## Abnahmekriterien

Prüfbar, nicht nach Gefühl:

1. `npm test` → 77 bestehende Tests weiterhin grün, neue Tests für neue Logik.
2. `npm run typecheck` → sauber.
3. `npx expo export --platform ios` → baut fehlerfrei.
4. Jede der 24 Bewegungen hat **≥ 6 Keyframes**; ein Test im Stil von
   `src/content/__tests__/content.test.ts` erzwingt das (und dass jede `MovementAnimationId` aus
   `src/domain/types.ts` eine Animation besitzt).
5. **Kein `setState`/`useState` mehr im Animations-Frameloop** — nachweisbar per Suche nach
   `requestAnimationFrame` in `src/ui/`.
6. Alle Textfarben aus `src/ui/theme.ts` erreichen ≥ 4.5:1 gegen `colors.background`; leg dafür
   einen kleinen Test oder ein Skript an.
7. Screenshots vorher/nachher für: Heute, Runner (Vorbereitung / Arbeit / Pause), Fortschritt mit
   Daten, Übungsdetail.

### Screenshot-Prüfung (funktioniert in dieser Umgebung)

```bash
npx expo export --platform web --output-dir /tmp/web
npx serve -s /tmp/web -l 8099 &
# Playwright liegt global: NODE_PATH=$(npm root -g), Chromium unter /opt/pw-browsers/chromium
# Seiten: /  /plan  /progress  /nutrition  /settings  /builder  /log/add  /exercise/box_jab
```

Erwartung: **null Konsolenfehler** auf allen Seiten (Ist-Zustand ist bereits null — das darf nicht
schlechter werden). Für den Runner: `Training starten` klicken, ~3 s warten (Vorbereitung), ~10 s
warten (Arbeit), einmal `Weiter` (Pause).

---

## Reihenfolge

1. Bewegungsanimationen auf Reanimated umstellen und Keyframes ausbauen — größter sichtbarer Effekt.
2. Runner-Oberfläche (Ring, Phasenwechsel, Satzpunkte).
3. Körperkarte mit anatomischen Pfaden.
4. Kalender/Statistik.
5. Typografie, Farben, Icon, Splash, Barrierefreiheit.

Nach jedem Schritt committen. Wenn der Umfang zu groß wird, sind Schritte 1–2 der Kern; 3–5 dürfen
in eine Folgesession — dann aber ausdrücklich sagen, was offen blieb.
