# Iron Coach

Persönliche Trainings-App für Profisportler-Methodik im Wohnzimmer. Erste Sportart ist **Boxen**;
**Rudern** und **Laufen & Sprint** sind bereits enthalten. Alles funktioniert **ohne jedes Gerät** —
fehlt eine Ausrüstung, ersetzt die App die Übung automatisch durch eine Variante, die dieselbe
Hauptmuskulatur trainiert.

Die App läuft komplett lokal auf dem Gerät. Kein Konto, kein Server, keine Datenübertragung.

## Starten

```bash
cd fitness-app
npm install
npx expo start          # danach i (iOS), a (Android) oder w (Web)
```

Getestet mit Expo SDK 57 / React Native 0.86. Expo Go reicht für alles außer dem Apple-Health-Export
(siehe unten).

```bash
npm test          # 77 Tests der Trainingslogik und der Inhalte
npm run typecheck # tsc --noEmit
```

## Kern: die Trainingseinheit

Der Runner (`app/session/run.tsx`) spielt den Tagesplan im **Autopilot** durch:

- Vor jeder Übung ein `prepare`-Schritt, der die **Bewegung als animierte Strichfigur zeigt** —
  du siehst immer, was als Nächstes kommt, bevor die Uhr läuft.
- Zeitsätze zählen herunter und schalten selbstständig weiter; die letzten drei Sekunden vibrieren,
  jede neue Übung wird angesagt. Das Handy kann in der Tasche bleiben.
- Wiederholungssätze laufen im Autopilot ebenfalls durch (Vorgabe vorbelegt) und lassen sich
  **in der folgenden Pause korrigieren** — dadurch stimmen die Zahlen, ohne den Fluss zu brechen.
- Die Pausenlänge kommt aus dem Plan oder aus einer **frei definierbaren Vorgabe** im Profil.
- Am Ende: Dauer, aktive Zeit, Kalorien, Erfüllungsgrad und belastete Muskulatur.

## Anpassung des Trainingsplans

Jedes Programm besteht aus **Meilensteinen** (Boxen: 4, von „Fundament“ bis „Elite-Block“). Nach jeder
gespeicherten Einheit bewertet `src/domain/progression.ts` den Verlauf:

- **Erfüllungsgrad** je Einheit = geleistetes Volumen ÷ Vorgabe (ein einzelner Ausreißer wird bei
  150 % gekappt, damit er einen ausgelassenen Satz nicht überdeckt).
- **Aufstieg**, sobald genug Einheiten *auf oder über* Vorgabe innerhalb des Zeitfensters liegen
  (Meilenstein 1: 6 Einheiten in 21 Tagen; die Hürden steigen mit jeder Stufe). Der Sprung passiert
  automatisch — die App fragt nicht, sie schaltet frei.
- **Rückstufung** nach drei Einheiten deutlich unter Vorgabe, nie unter Stufe 1.

Manuell lässt sich jede Stufe im Tab *Plan* wählen.

## Muskulatur, Kalorien, Aufbau-Bewertung

- Jede Übung deklariert ihre **Muskelanteile**; daraus entsteht die Heatmap auf dem Körper
  (Vorder- und Rückseite) und die Wochenauswertung je Muskel.
- **Kalorien** über die MET-Formel (`MET × 3,5 × kg ÷ 200` pro Minute), Arbeitszeit und Pausen
  getrennt gerechnet.
- **Muskelaufbau** über „harte Sätze“ je Muskel und Woche: 60 s unter Spannung oder ein Satz ab
  5 Wiederholungen zählen als ein Satz, gewichtet mit dem Aufbaureiz der Übung. Technikarbeit wie
  Schattenboxen zählt dadurch nicht wie ein Krafttraining. Zielbereich: 12–20 Sätze pro Muskel/Woche.

## Tracking & Streak

Kalender der letzten fünf Wochen, aktuelle und längste Serie, Verlauf mit Erfüllungsgrad.
**Vergangene Trainings lassen sich nachtragen** (Tab *Fortschritt* → „Nachtragen“): Datum wählen,
Einheit wählen, Abweichungen korrigieren — die Einheit zählt für die Meilenstein-Logik wie eine
live absolvierte. Abgehakte **Ruhetage** halten die Serie am Leben, ohne sie hochzuzählen.

## Ausrüstung und Ersatzübungen

Im Profil wählst du aus, was du besitzt (Standard: nichts). `src/domain/equipment.ts` löst jede
geplante Übung so auf:

1. Übung wie geplant, wenn die Ausrüstung da ist,
2. sonst die hinterlegte Alternative,
3. sonst **irgendeine gerätefreie Übung mit derselben Hauptmuskulatur**.

Ein Test stellt sicher, dass *jede* Einheit *jedes* mitgelieferten Programms ohne Ausrüstung
trainierbar ist.

## Eigene Pläne und neue Sportarten

Der Plan-Baukasten (`app/builder/index.tsx`) stellt aus dem gesamten Katalog eigene Einheiten
zusammen — Sätze, Vorgaben, Pausen — und legt sie als Programm mit derselben Meilenstein-Logik an.

Eine **neue Sportart** braucht drei Dinge und keine UI-Änderung:

1. `src/content/exercises/<sport>.ts` — Übungen mit Muskelanteilen, MET, Aufbaureiz, Animation,
2. `src/content/programs/<sport>.ts` — Meilensteine mit Tagen,
3. einen Eintrag in `SPORTS` in `src/content/index.ts`.

## Ernährung (sekundär)

Tagesziel aus Mifflin-St-Jeor plus dem tatsächlichen Trainingsverbrauch der letzten Woche, Makros je
nach Ziel (Fett verlieren / halten / aufbauen / Leistung) und passende Gerichte samt Rezept.
Bewusst schlank gehalten — der Kern der App ist das Training.

## Apple Health

HealthKit ist nicht Teil des Expo SDK. Der Export nutzt das kostenlose, MIT-lizenzierte Modul
`@kingstinct/react-native-healthkit` und ist deshalb **optional**: ist es installiert, schreibt die App
abgeschlossene Einheiten als Workout mit Kalorien nach Apple Health; fehlt es, sagt sie das im Profil
klar und trainiert normal weiter.

```bash
npx expo install @kingstinct/react-native-healthkit
npx expo prebuild && npx expo run:ios   # Development Build nötig, in Expo Go nicht verfügbar
```

## Aufbau

```
app/                     Screens (expo-router)
  (tabs)/                Heute · Plan · Fortschritt · Ernährung · Profil
  session/run.tsx        Runner mit Timer, Autopilot und Bewegungsanzeige
  log/add.tsx            Training nachtragen
  builder/index.tsx      eigener Plan
src/domain/              reine Logik, vollständig getestet
  progression.ts         Erfüllungsgrad, Auf- und Abstieg
  session.ts             Plan → abspielbare Timeline
  equipment.ts           Ersatzübungen
  muscles.ts             harte Sätze, Wochenbewertung
  energy.ts              Kalorien
  streak.ts, dates.ts, nutrition.ts
src/content/             Übungskatalog, Programme, Rezepte
src/store/               Zustand + Persistenz (AsyncStorage)
src/ui/                  Theme, Strichfiguren-Animationen, Komponenten
```

Die Logik in `src/domain` kennt weder React noch Storage — deshalb ist sie mit reinen Unit-Tests
abgedeckt und beim Hinzufügen einer Sportart nicht anzufassen.

## Hinweis

Die App ersetzt weder Trainer noch ärztlichen Rat. Kalorien- und Aufbauwerte sind Schätzungen auf
Basis anerkannter Formeln, keine Messungen.
