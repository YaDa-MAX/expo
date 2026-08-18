import type { NewsArticle } from './types';

/**
 * Von Hand geschriebene Einordnungen zu den Neuzugängen vom 18.08.2026.
 * Sie zeigen zugleich das Format, in dem der tägliche Agent schreibt: was ist
 * neu, und was heißt das für jemanden, der schon etwas besitzt.
 */
export const curatedArticles: NewsArticle[] = [
  {
    id: 'kamera-2026-08-18-l-mount-und-zwei-objektive',
    domain: 'camera',
    date: '2026-08-18',
    origin: 'kuratiert',
    title: 'L-Mount bekommt zwei Gehäuse, Sony E zwei Objektive',
    teaser:
      'Vier Neuzugänge, die sich in bestehende Setups einfügen — und einer, der eine Gewohnheit bricht.',
    body: [
      'Die Sigma BF und die Lumix S1II teilen sich das L-Bajonett und damit den Objektivbestand, der im Katalog schon liegt: das Sigma 24–70 mm F2.8 DG DN II und das Lumix S 20–60 mm passen an beide ohne Adapter. Wer bislang nur die S5II hatte, tauscht also das Gehäuse und behält die Optik.',
      'Eine Besonderheit hat die BF: sie hat keinen Kartenschacht, sondern internen Speicher. Die App zeigt deshalb bei ihr keine Speicherkarten-Prüfung an — es gibt schlicht keinen Slot, gegen den sie prüfen könnte. Wer viel unterwegs auslagert, sollte das vor dem Kauf wissen.',
      'Bei den Objektiven sind zwei Filtergewinde dazugekommen, die im Bestand oft schon vorhanden sind: 67 mm beim Sony FE 16–25 mm F2.8 G, 82 mm beim Viltrox AF 135 mm F1.8 LAB. Wer einen 82-mm-Polfilter besitzt, kann ihn mit einem Step-up-Ring auch am 67er nutzen — die App schlägt den passenden Ring vor, sobald beide Teile im Bestand liegen.',
    ],
    entryIds: ['sigma-bf', 'panasonic-s1ii', 'sony-fe-16-25-f28-g', 'viltrox-af-135-18-lab'],
  },
  {
    id: 'pc-2026-08-18-b850-cudimm-und-lange-karten',
    domain: 'pc',
    date: '2026-08-18',
    origin: 'kuratiert',
    title: 'Ein Board, ein sehr schneller Speicher und Platz für lange Karten',
    teaser:
      'Die Neuzugänge lösen drei konkrete Engpässe — und einer davon ist ein Missverständnis wert.',
    body: [
      'Das MAG B850 Tomahawk MAX ergänzt die AM5-Reihe um ein Board mit PCIe 5.0 und vier M.2-Slots. Für bestehende AM5-Prozessoren ändert sich am Sockel nichts; interessant ist es vor allem, wenn eine PCIe-5.0-SSD wie die neu aufgenommene Crucial T710 einziehen soll und das alte Board nur PCIe 4.0 liefert.',
      'Der G.Skill Trident Z5 CK mit DDR5-9600 ist der Riegel, bei dem man aufpassen muss. CUDIMM-Speicher braucht ein Board, das ihn ausdrücklich unterstützt, und der beworbene Takt liegt weit über dem Standard von 5600 MT/s. Die App weist genau darauf hin: ohne aktiviertes EXPO- oder XMP-Profil im BIOS läuft er langsamer als gekauft.',
      'Das Fractal North XL schließlich nimmt Grafikkarten bis 413 mm auf. Damit passt auch die längste Karte im Katalog, die ROG Astral RTX 5090 mit 358 mm, ohne Rechnerei — im normalen North wäre bei 355 mm Schluss gewesen.',
    ],
    entryIds: [
      'msi-mag-b850-tomahawk-max',
      'gskill-trident-z5-ck-9600',
      'fractal-north-xl',
      'crucial-t710-2tb',
    ],
  },
  {
    id: 'uhren-2026-08-18-sechsundzwanzig-millimeter',
    domain: 'style',
    date: '2026-08-18',
    origin: 'kuratiert',
    title: '26 Millimeter: die Bandbreite, die bisher gefehlt hat',
    teaser:
      'Große Outdoor-Uhren brauchen breitere Bänder — im Katalog gab es dafür bis jetzt nichts.',
    body: [
      'Die Instinct 3 in 50 mm nutzt einen Bandanstoß von 26 mm. Bis heute endete der Katalog bei 22 mm, jede Bandsuche für diese Uhr wäre also ins Leere gelaufen. Mit dem neuen Silikonband von Barton gibt es jetzt genau ein passendes Gegenstück — und die App sagt bei allen anderen Bändern klar, welche Breite sie stattdessen bräuchte.',
      'Die Seiko 5 Sports GMT bleibt bei 22 mm und passt damit auf alles, was für die 5 Sports oder die Turtle schon im Bestand liegt: Oyster-Stahlband, NATO, Kautschuk. Wer eine der beiden besitzt, kann die Bänder zwischen den Uhren tauschen, ohne etwas nachzukaufen.',
      'Beim Woll-Overshirt geht es nicht um Millimeter, sondern um die Stilwelt: es liegt in Workwear auf Stilniveau 3 und vermittelt damit zwischen Chino und Flanellhemd. Genau solche Zwischenstücke braucht es, wenn zwei Teile im Setup stilistisch zwei Stufen auseinanderliegen.',
    ],
    entryIds: [
      'garmin-instinct-3-50',
      'barton-silicone-qr-26',
      'seiko-5-sports-gmt-ssk001',
      'wool-overshirt-charcoal',
    ],
  },
  {
    id: 'werkzeug-2026-08-18-drei-maschinen-drei-systeme',
    domain: 'tools',
    date: '2026-08-18',
    origin: 'kuratiert',
    title: 'Drei Maschinen, drei Akkusysteme — die teuerste Entscheidung zuerst',
    teaser:
      'Beim Werkzeugkauf entscheidet nicht die Maschine, sondern das System, an das sie einen bindet.',
    body: [
      'Die drei neuen Maschinen sind bewusst aus drei Lagern: die GSR 18V-150 C gehört zu Bosch Professional 18V, die DF002G zu Makita XGT 40V, der Bohrhammer KH 18 LTX BL 24 zu Metabo CAS 18V. Keiner ihrer Akkus passt auf eine der anderen — auch nicht bei gleicher Spannung, auch nicht beim selben Hersteller.',
      'Das ist der Punkt, an dem die App am meisten Geld spart. Wer schon Akkus hat, sollte die Maschine danach aussuchen, nicht umgekehrt: ein zweites System bedeutet zweite Akkus, zweites Ladegerät und einen zweiten Koffer, der nie beim richtigen Auto liegt.',
      'Passend dazu ist der ProCORE18V mit 5,5 Ah dazugekommen — die Größe zwischen dem handlichen 4-Ah-Akku und dem schweren 8-Ah-Block. Für Bohrhammer und Kreissäge reicht 4 Ah oft nicht durch, 8 Ah macht den Schrauber kopflastig; 5,5 Ah ist der Kompromiss, der beides erträglich hält.',
    ],
    entryIds: [
      'bosch-gsr-18v-150-c',
      'makita-df002g',
      'metabo-kh-18-ltx-24',
      'bosch-procore-18v-55',
    ],
  },
];
