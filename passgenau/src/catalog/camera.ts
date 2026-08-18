import { addedOn, category } from './define';
import type { Gear } from '../domain/types';

/**
 * Kameratechnik, die man heute regulär kaufen kann, ergänzt um Auslaufmodelle
 * und Klassiker, die nur noch über Reseller und den Gebrauchtmarkt laufen.
 * Preise sind grobe Straßenpreise in Euro und ordnen nur die Vorschläge.
 */

const body = category('camera', 'camera-body');
const lens = category('camera', 'lens');
const adapter = category('camera', 'lens-adapter');
const filter = category('camera', 'filter');
const ring = category('camera', 'step-up-ring');
const card = category('camera', 'memory-card');
const flash = category('camera', 'flash');
const tripod = category('camera', 'tripod');
const battery = category('camera', 'camera-battery');

const SD1 = ['SD UHS-I'];
const SD2 = ['SD UHS-II'];
const SD2_CFA = ['SD UHS-II', 'CFexpress Type A'];
const SD2_CFB = ['SD UHS-II', 'CFexpress Type B'];
const MI = 'Sony Multi-Interface';
const ISO = 'ISO-518';

const bodies: Gear[] = [
  // ── Sony E ──────────────────────────────────────────────────────────────
  body('sony-a1ii', 'Sony', 'α1 II', [98, 7000, 2024], { mount: 'Sony E', sensor: 'Vollformat', cardSlots: SD2_CFA, shoe: MI, ttl: 'Sony', battery: 'NP-FZ100', weightG: 743 }),
  body('sony-a9iii', 'Sony', 'α9 III', [96, 6300, 2023], { mount: 'Sony E', sensor: 'Vollformat', cardSlots: SD2_CFA, shoe: MI, ttl: 'Sony', battery: 'NP-FZ100', weightG: 703 }),
  body('sony-a7rv', 'Sony', 'α7R V', [92, 3600, 2022], { mount: 'Sony E', sensor: 'Vollformat', cardSlots: SD2_CFA, shoe: MI, ttl: 'Sony', battery: 'NP-FZ100', weightG: 723 }),
  body('sony-a7siii', 'Sony', 'α7S III', [86, 3400, 2020, 'auslauf'], { mount: 'Sony E', sensor: 'Vollformat', cardSlots: SD2_CFA, shoe: MI, ttl: 'Sony', battery: 'NP-FZ100', weightG: 699 }),
  body('sony-a7cr', 'Sony', 'α7CR', [84, 2900, 2023], { mount: 'Sony E', sensor: 'Vollformat', cardSlots: SD2, shoe: MI, ttl: 'Sony', battery: 'NP-FZ100', weightG: 515 }),
  body('sony-zve1', 'Sony', 'ZV-E1', [78, 2200, 2023], { mount: 'Sony E', sensor: 'Vollformat', cardSlots: SD2, shoe: MI, ttl: 'Sony', battery: 'NP-FZ100', weightG: 483 }),
  body('sony-a7iv', 'Sony', 'α7 IV', [76, 2200, 2021], { mount: 'Sony E', sensor: 'Vollformat', cardSlots: SD2_CFA, shoe: MI, ttl: 'Sony', battery: 'NP-FZ100', weightG: 658 }),
  body('sony-a7cii', 'Sony', 'α7C II', [74, 2000, 2023], { mount: 'Sony E', sensor: 'Vollformat', cardSlots: SD2, shoe: MI, ttl: 'Sony', battery: 'NP-FZ100', weightG: 514 }),
  body('sony-a6700', 'Sony', 'α6700', [66, 1400, 2023], { mount: 'Sony E', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD2, shoe: MI, ttl: 'Sony', battery: 'NP-FZ100', weightG: 493 }),
  body('sony-zve10ii', 'Sony', 'ZV-E10 II', [52, 1000, 2024], { mount: 'Sony E', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD2, shoe: MI, ttl: 'Sony', battery: 'NP-FZ100', weightG: 292 }),
  body('sony-a6400', 'Sony', 'α6400', [48, 850, 2019, 'auslauf'], { mount: 'Sony E', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD1, shoe: MI, ttl: 'Sony', battery: 'NP-FW50', weightG: 403 }),

  // ── Canon RF und EF ─────────────────────────────────────────────────────
  body('canon-eos-r5-ii', 'Canon', 'EOS R5 Mark II', [94, 4400, 2024], { mount: 'Canon RF', sensor: 'Vollformat', cardSlots: SD2_CFB, shoe: ISO, ttl: 'Canon E-TTL II', battery: 'LP-E6P', weightG: 746 }),
  body('canon-eos-r6-ii', 'Canon', 'EOS R6 Mark II', [82, 2200, 2022], { mount: 'Canon RF', sensor: 'Vollformat', cardSlots: SD2, shoe: ISO, ttl: 'Canon E-TTL II', battery: 'LP-E6NH', weightG: 670 }),
  body('canon-eos-r8', 'Canon', 'EOS R8', [66, 1400, 2023], { mount: 'Canon RF', sensor: 'Vollformat', cardSlots: SD2, shoe: ISO, ttl: 'Canon E-TTL II', battery: 'LP-E17', weightG: 461 }),
  body('canon-eos-r7', 'Canon', 'EOS R7', [62, 1300, 2022], { mount: 'Canon RF', sensor: 'APS-C', cropFactor: 1.6, cardSlots: SD2, shoe: ISO, ttl: 'Canon E-TTL II', battery: 'LP-E6NH', weightG: 612 }),
  body('canon-eos-r10', 'Canon', 'EOS R10', [50, 900, 2022], { mount: 'Canon RF', sensor: 'APS-C', cropFactor: 1.6, cardSlots: SD2, shoe: ISO, ttl: 'Canon E-TTL II', battery: 'LP-E17', weightG: 429 }),
  body('canon-eos-r50', 'Canon', 'EOS R50', [44, 700, 2023], { mount: 'Canon RF', sensor: 'APS-C', cropFactor: 1.6, cardSlots: SD1, shoe: ISO, ttl: 'Canon E-TTL II', battery: 'LP-E17', weightG: 375 }),
  body('canon-eos-r100', 'Canon', 'EOS R100', [34, 450, 2023], { mount: 'Canon RF', sensor: 'APS-C', cropFactor: 1.6, cardSlots: SD1, shoe: ISO, ttl: 'Canon E-TTL II', battery: 'LP-E17', weightG: 356 }),
  body('canon-eos-90d', 'Canon', 'EOS 90D', [56, 900, 2019, 'auslauf'], { mount: 'Canon EF', sensor: 'APS-C', cropFactor: 1.6, cardSlots: SD2, shoe: ISO, ttl: 'Canon E-TTL II', battery: 'LP-E6N', weightG: 701 }),
  body('canon-eos-6d-ii', 'Canon', 'EOS 6D Mark II', [50, 650, 2017, 'gebraucht'], { mount: 'Canon EF', sensor: 'Vollformat', cardSlots: SD1, shoe: ISO, ttl: 'Canon E-TTL II', battery: 'LP-E6N', weightG: 765 }),

  // ── Nikon Z und F ───────────────────────────────────────────────────────
  body('nikon-z9', 'Nikon', 'Z9', [96, 5400, 2021], { mount: 'Nikon Z', sensor: 'Vollformat', cardSlots: ['CFexpress Type B'], shoe: ISO, ttl: 'Nikon i-TTL', battery: 'EN-EL18d', weightG: 1340 }),
  body('nikon-z8', 'Nikon', 'Z8', [92, 3900, 2023], { mount: 'Nikon Z', sensor: 'Vollformat', cardSlots: SD2_CFB, shoe: ISO, ttl: 'Nikon i-TTL', battery: 'EN-EL15c', weightG: 910 }),
  body('nikon-z6iii', 'Nikon', 'Z6III', [84, 2400, 2024], { mount: 'Nikon Z', sensor: 'Vollformat', cardSlots: SD2_CFB, shoe: ISO, ttl: 'Nikon i-TTL', battery: 'EN-EL15c', weightG: 760 }),
  body('nikon-zf', 'Nikon', 'Zf', [80, 2000, 2023], { mount: 'Nikon Z', sensor: 'Vollformat', cardSlots: ['SD UHS-II', 'microSD UHS-I'], shoe: ISO, ttl: 'Nikon i-TTL', battery: 'EN-EL15c', weightG: 710 }),
  body('nikon-z5ii', 'Nikon', 'Z5II', [70, 1900, 2025], { mount: 'Nikon Z', sensor: 'Vollformat', cardSlots: SD2, shoe: ISO, ttl: 'Nikon i-TTL', battery: 'EN-EL15c', weightG: 700 }),
  body('nikon-z50ii', 'Nikon', 'Z50II', [52, 900, 2024], { mount: 'Nikon Z', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD2, shoe: ISO, ttl: 'Nikon i-TTL', battery: 'EN-EL25', weightG: 550 }),
  body('nikon-zfc', 'Nikon', 'Z fc', [44, 750, 2021, 'auslauf'], { mount: 'Nikon Z', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD1, shoe: ISO, ttl: 'Nikon i-TTL', battery: 'EN-EL25', weightG: 445 }),
  body('nikon-d850', 'Nikon', 'D850', [74, 1700, 2017, 'gebraucht'], { mount: 'Nikon F', sensor: 'Vollformat', cardSlots: SD2, shoe: ISO, ttl: 'Nikon i-TTL', battery: 'EN-EL15a', weightG: 1005 }),
  body('nikon-d780', 'Nikon', 'D780', [68, 1600, 2020, 'auslauf'], { mount: 'Nikon F', sensor: 'Vollformat', cardSlots: SD2, shoe: ISO, ttl: 'Nikon i-TTL', battery: 'EN-EL15b', weightG: 840 }),

  // ── Fujifilm ────────────────────────────────────────────────────────────
  body('fujifilm-xh2s', 'Fujifilm', 'X-H2S', [86, 2100, 2022], { mount: 'Fujifilm X', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD2_CFB, shoe: ISO, ttl: 'Fujifilm TTL', battery: 'NP-W235', weightG: 660 }),
  body('fujifilm-xh2', 'Fujifilm', 'X-H2', [84, 1900, 2022], { mount: 'Fujifilm X', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD2_CFB, shoe: ISO, ttl: 'Fujifilm TTL', battery: 'NP-W235', weightG: 660 }),
  body('fujifilm-xt5', 'Fujifilm', 'X-T5', [74, 1600, 2022], { mount: 'Fujifilm X', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD2, shoe: ISO, ttl: 'Fujifilm TTL', battery: 'NP-W235', weightG: 557 }),
  body('fujifilm-xs20', 'Fujifilm', 'X-S20', [64, 1300, 2023], { mount: 'Fujifilm X', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD2, shoe: ISO, ttl: 'Fujifilm TTL', battery: 'NP-W235', weightG: 491 }),
  body('fujifilm-xt50', 'Fujifilm', 'X-T50', [62, 1200, 2024], { mount: 'Fujifilm X', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD2, shoe: ISO, ttl: 'Fujifilm TTL', battery: 'NP-W126S', weightG: 438 }),
  body('fujifilm-gfx100s-ii', 'Fujifilm', 'GFX100S II', [95, 5000, 2024], { mount: 'Fujifilm G', sensor: 'Mittelformat', cropFactor: 0.79, cardSlots: SD2, shoe: ISO, ttl: 'Fujifilm TTL', battery: 'NP-W235', weightG: 883 }),

  // ── Panasonic, OM System, Pentax ────────────────────────────────────────
  body('panasonic-s5ii', 'Panasonic', 'Lumix S5II', [78, 1700, 2023], { mount: 'Leica L', sensor: 'Vollformat', cardSlots: SD2, shoe: ISO, ttl: 'Panasonic TTL', battery: 'DMW-BLK22', weightG: 740 }),
  body('panasonic-gh7', 'Panasonic', 'Lumix GH7', [80, 2100, 2024], { mount: 'MFT', sensor: 'MFT', cropFactor: 2, cardSlots: SD2_CFB, shoe: ISO, ttl: 'Panasonic TTL', battery: 'DMW-BLK22', weightG: 805 }),
  body('panasonic-g9ii', 'Panasonic', 'Lumix G9 II', [70, 1500, 2023], { mount: 'MFT', sensor: 'MFT', cropFactor: 2, cardSlots: SD2, shoe: ISO, ttl: 'Panasonic TTL', battery: 'DMW-BLK22', weightG: 658 }),
  body('om-system-om1-ii', 'OM System', 'OM-1 Mark II', [76, 2000, 2024], { mount: 'MFT', sensor: 'MFT', cropFactor: 2, cardSlots: SD2, shoe: ISO, ttl: 'OM System TTL', battery: 'BLX-1', weightG: 599 }),
  body('om-system-om5', 'OM System', 'OM-5', [54, 950, 2022], { mount: 'MFT', sensor: 'MFT', cropFactor: 2, cardSlots: SD2, shoe: ISO, ttl: 'OM System TTL', battery: 'BLS-50', weightG: 414 }),
  body('pentax-k3-iii', 'Pentax', 'K-3 Mark III', [66, 1700, 2021], { mount: 'Pentax K', sensor: 'APS-C', cropFactor: 1.5, cardSlots: SD2, shoe: ISO, ttl: 'Pentax P-TTL', battery: 'D-LI90', weightG: 820 }),
];

const lenses: Gear[] = [
  // ── Sony E, Vollformat ──────────────────────────────────────────────────
  lens('sony-fe-70-200-gm2', 'Sony', 'FE 70–200 mm F2.8 GM OSS II', [94, 2500], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 77, focalLength: '70–200 mm', aperture: 'f/2.8', weightG: 1045 }),
  lens('sony-fe-24-70-gm2', 'Sony', 'FE 24–70 mm F2.8 GM II', [93, 2100], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '24–70 mm', aperture: 'f/2.8', weightG: 695 }),
  lens('sony-fe-16-35-gm2', 'Sony', 'FE 16–35 mm F2.8 GM II', [92, 2200], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '16–35 mm', aperture: 'f/2.8', weightG: 547 }),
  lens('sony-fe-50-12-gm', 'Sony', 'FE 50 mm F1.2 GM', [90, 2000], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 72, focalLength: '50 mm', aperture: 'f/1.2', weightG: 778 }),
  lens('sony-fe-35-14-gm', 'Sony', 'FE 35 mm F1.4 GM', [88, 1400], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 67, focalLength: '35 mm', aperture: 'f/1.4', weightG: 524 }),
  lens('sony-fe-200-600-g', 'Sony', 'FE 200–600 mm F5.6–6.3 G OSS', [84, 1800], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 95, focalLength: '200–600 mm', aperture: 'f/5.6–6.3', weightG: 2115 }),
  lens('sony-fe-20-70-g', 'Sony', 'FE 20–70 mm F4 G', [82, 1400], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 72, focalLength: '20–70 mm', aperture: 'f/4', weightG: 488 }),
  lens('sony-fe-90-28-macro', 'Sony', 'FE 90 mm F2.8 Macro G OSS', [80, 1000], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 62, focalLength: '90 mm', aperture: 'f/2.8', weightG: 602 }),
  lens('sony-fe-70-200-f4-ii', 'Sony', 'FE 70–200 mm F4 Macro G OSS II', [80, 1500], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 72, focalLength: '70–200 mm', aperture: 'f/4', weightG: 794 }),
  lens('sony-fe-85-18', 'Sony', 'FE 85 mm F1.8', [70, 550], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 67, focalLength: '85 mm', aperture: 'f/1.8', weightG: 371 }),
  lens('sony-fe-50-18', 'Sony', 'FE 50 mm F1.8', [32, 200], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 49, focalLength: '50 mm', aperture: 'f/1.8', weightG: 186 }),
  lens('sigma-28-45-f18-dgdn', 'Sigma', '28–45 mm F1.8 DG DN Art (E)', [86, 1400], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '28–45 mm', aperture: 'f/1.8', weightG: 960 }),
  lens('tamron-35-150-f2-28', 'Tamron', '35–150 mm F2–2.8 Di III VXD (E)', [88, 1700], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '35–150 mm', aperture: 'f/2–2.8', weightG: 1165 }),
  lens('sigma-24-70-dgdn-ii', 'Sigma', '24–70 mm F2.8 DG DN II Art (E)', [82, 1050], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '24–70 mm', aperture: 'f/2.8', weightG: 745 }),
  lens('tamron-28-75-g2-e', 'Tamron', '28–75 mm F2.8 Di III VXD G2 (E)', [76, 750], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 67, focalLength: '28–75 mm', aperture: 'f/2.8', weightG: 540 }),
  lens('viltrox-af-16-18-fe', 'Viltrox', 'AF 16 mm F1.8 FE', [70, 550], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 77, focalLength: '16 mm', aperture: 'f/1.8', weightG: 550 }),
  lens('samyang-af-75-18-fe', 'Samyang', 'AF 75 mm F1.8 FE', [60, 350], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 58, focalLength: '75 mm', aperture: 'f/1.8', weightG: 230 }),

  // ── Sony E, APS-C ───────────────────────────────────────────────────────
  lens('tamron-17-70-b070', 'Tamron', '17–70 mm F2.8 Di III-A VC (E)', [74, 700], { mount: 'Sony E', imageCircle: 'APS-C', filterThreadMm: 67, focalLength: '17–70 mm', aperture: 'f/2.8', weightG: 525 }),
  lens('sony-e-16-55-g', 'Sony', 'E 16–55 mm F2.8 G', [72, 1100], { mount: 'Sony E', imageCircle: 'APS-C', filterThreadMm: 67, focalLength: '16–55 mm', aperture: 'f/2.8', weightG: 494 }),
  lens('sony-e-70-350-g', 'Sony', 'E 70–350 mm F4.5–6.3 G OSS', [68, 800], { mount: 'Sony E', imageCircle: 'APS-C', filterThreadMm: 67, focalLength: '70–350 mm', aperture: 'f/4.5–6.3', weightG: 625 }),
  lens('sigma-56-14-dcdn-e', 'Sigma', '56 mm F1.4 DC DN (E)', [66, 400], { mount: 'Sony E', imageCircle: 'APS-C', filterThreadMm: 55, focalLength: '56 mm', aperture: 'f/1.4', weightG: 280 }),
  lens('sigma-16-14-dcdn-e', 'Sigma', '16 mm F1.4 DC DN (E)', [62, 400], { mount: 'Sony E', imageCircle: 'APS-C', filterThreadMm: 67, focalLength: '16 mm', aperture: 'f/1.4', weightG: 405 }),

  // ── Canon RF ────────────────────────────────────────────────────────────
  lens('canon-rf-70-200-f28l', 'Canon', 'RF 70–200 mm F2.8L IS USM', [92, 2600], { mount: 'Canon RF', imageCircle: 'Vollformat', filterThreadMm: 77, focalLength: '70–200 mm', aperture: 'f/2.8', weightG: 1070 }),
  lens('canon-rf-24-70-f28l', 'Canon', 'RF 24–70 mm F2.8L IS USM', [92, 2300], { mount: 'Canon RF', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '24–70 mm', aperture: 'f/2.8', weightG: 900 }),
  lens('canon-rf-100-500l', 'Canon', 'RF 100–500 mm F4.5–7.1L IS USM', [90, 2800], { mount: 'Canon RF', imageCircle: 'Vollformat', filterThreadMm: 77, focalLength: '100–500 mm', aperture: 'f/4.5–7.1', weightG: 1370 }),
  lens('canon-rf-24-105-f4l', 'Canon', 'RF 24–105 mm F4L IS USM', [78, 1000], { mount: 'Canon RF', imageCircle: 'Vollformat', filterThreadMm: 77, focalLength: '24–105 mm', aperture: 'f/4', weightG: 700 }),
  lens('canon-rf-85-2-macro', 'Canon', 'RF 85 mm F2 Macro IS STM', [62, 600], { mount: 'Canon RF', imageCircle: 'Vollformat', filterThreadMm: 67, focalLength: '85 mm', aperture: 'f/2', weightG: 500 }),
  lens('canon-rf-35-18-macro', 'Canon', 'RF 35 mm F1.8 Macro IS STM', [58, 500], { mount: 'Canon RF', imageCircle: 'Vollformat', filterThreadMm: 52, focalLength: '35 mm', aperture: 'f/1.8', weightG: 305 }),
  lens('canon-rf-50-18-stm', 'Canon', 'RF 50 mm F1.8 STM', [34, 200], { mount: 'Canon RF', imageCircle: 'Vollformat', filterThreadMm: 43, focalLength: '50 mm', aperture: 'f/1.8', weightG: 160 }),
  lens('sigma-18-50-f28-rf', 'Sigma', '18–50 mm F2.8 DC DN (RF)', [66, 550], { mount: 'Canon RF', imageCircle: 'APS-C', filterThreadMm: 55, focalLength: '18–50 mm', aperture: 'f/2.8', weightG: 290 }),
  lens('canon-rfs-10-18', 'Canon', 'RF-S 10–18 mm F4.5–6.3 IS STM', [50, 350], { mount: 'Canon RF', imageCircle: 'APS-C', filterThreadMm: 49, focalLength: '10–18 mm', aperture: 'f/4.5–6.3', weightG: 150 }),
  lens('canon-rfs-18-150', 'Canon', 'RF-S 18–150 mm F3.5–6.3 IS STM', [44, 450], { mount: 'Canon RF', imageCircle: 'APS-C', filterThreadMm: 55, focalLength: '18–150 mm', aperture: 'f/3.5–6.3', weightG: 310 }),

  // ── Canon EF (Auslauf und Gebrauchtmarkt) ───────────────────────────────
  lens('canon-ef-24-70-f28l-ii', 'Canon', 'EF 24–70 mm f/2.8L II USM', [86, 1300, undefined, 'gebraucht'], { mount: 'Canon EF', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '24–70 mm', aperture: 'f/2.8', weightG: 805 }),
  lens('canon-ef-70-200-f28l-ii', 'Canon', 'EF 70–200 mm f/2.8L IS II USM', [84, 1100, undefined, 'gebraucht'], { mount: 'Canon EF', imageCircle: 'Vollformat', filterThreadMm: 77, focalLength: '70–200 mm', aperture: 'f/2.8', weightG: 1490 }),
  lens('sigma-18-35-f18-ef', 'Sigma', '18–35 mm F1.8 DC HSM Art (EF)', [70, 550, undefined, 'gebraucht'], { mount: 'Canon EF', imageCircle: 'APS-C', filterThreadMm: 72, focalLength: '18–35 mm', aperture: 'f/1.8', weightG: 810 }),
  lens('canon-ef-50-18-stm', 'Canon', 'EF 50 mm f/1.8 STM', [30, 130, undefined, 'auslauf'], { mount: 'Canon EF', imageCircle: 'Vollformat', filterThreadMm: 49, focalLength: '50 mm', aperture: 'f/1.8', weightG: 160 }),

  // ── Nikon Z und F ───────────────────────────────────────────────────────
  lens('nikon-z-70-200-28s', 'Nikon', 'NIKKOR Z 70–200 mm f/2.8 VR S', [92, 2400], { mount: 'Nikon Z', imageCircle: 'Vollformat', filterThreadMm: 77, focalLength: '70–200 mm', aperture: 'f/2.8', weightG: 1360 }),
  lens('nikon-z-24-70-28s', 'Nikon', 'NIKKOR Z 24–70 mm f/2.8 S', [90, 2000], { mount: 'Nikon Z', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '24–70 mm', aperture: 'f/2.8', weightG: 805 }),
  lens('nikon-z-24-120-f4s', 'Nikon', 'NIKKOR Z 24–120 mm f/4 S', [84, 1100], { mount: 'Nikon Z', imageCircle: 'Vollformat', filterThreadMm: 77, focalLength: '24–120 mm', aperture: 'f/4', weightG: 630 }),
  lens('nikon-z-50-18s', 'Nikon', 'NIKKOR Z 50 mm f/1.8 S', [74, 600], { mount: 'Nikon Z', imageCircle: 'Vollformat', filterThreadMm: 62, focalLength: '50 mm', aperture: 'f/1.8', weightG: 415 }),
  lens('tamron-28-75-g2-z', 'Tamron', '28–75 mm F2.8 Di III VXD G2 (Z)', [76, 800], { mount: 'Nikon Z', imageCircle: 'Vollformat', filterThreadMm: 67, focalLength: '28–75 mm', aperture: 'f/2.8', weightG: 540 }),
  lens('nikon-z-40-2', 'Nikon', 'NIKKOR Z 40 mm f/2', [50, 250], { mount: 'Nikon Z', imageCircle: 'Vollformat', filterThreadMm: 52, focalLength: '40 mm', aperture: 'f/2', weightG: 170 }),
  lens('viltrox-af-35-18-z', 'Viltrox', 'AF 35 mm F1.8 Z', [66, 400], { mount: 'Nikon Z', imageCircle: 'Vollformat', filterThreadMm: 55, focalLength: '35 mm', aperture: 'f/1.8', weightG: 380 }),
  lens('nikon-z-dx-18-140', 'Nikon', 'NIKKOR Z DX 18–140 mm f/3.5–6.3 VR', [54, 550], { mount: 'Nikon Z', imageCircle: 'APS-C', filterThreadMm: 62, focalLength: '18–140 mm', aperture: 'f/3.5–6.3', weightG: 315 }),
  lens('nikon-z-dx-16-50', 'Nikon', 'NIKKOR Z DX 16–50 mm f/3.5–6.3 VR', [40, 300], { mount: 'Nikon Z', imageCircle: 'APS-C', filterThreadMm: 46, focalLength: '16–50 mm', aperture: 'f/3.5–6.3', weightG: 135 }),
  lens('nikon-af-s-24-70-28e', 'Nikon', 'AF-S 24–70 mm f/2.8E ED VR', [82, 1400, undefined, 'gebraucht'], { mount: 'Nikon F', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '24–70 mm', aperture: 'f/2.8', weightG: 1070 }),
  lens('nikon-af-s-50-18g', 'Nikon', 'AF-S 50 mm f/1.8G', [40, 170, undefined, 'gebraucht'], { mount: 'Nikon F', imageCircle: 'Vollformat', filterThreadMm: 58, focalLength: '50 mm', aperture: 'f/1.8', weightG: 185 }),

  // ── Fujifilm ────────────────────────────────────────────────────────────
  lens('fuji-gf-32-64', 'Fujifilm', 'GF 32–64 mm F4 R LM WR', [86, 2000], { mount: 'Fujifilm G', imageCircle: 'Mittelformat', filterThreadMm: 77, focalLength: '32–64 mm', aperture: 'f/4', weightG: 875 }),
  lens('fuji-xf-16-55-ii', 'Fujifilm', 'XF 16–55 mm F2.8 R LM WR II', [84, 1200], { mount: 'Fujifilm X', imageCircle: 'APS-C', filterThreadMm: 72, focalLength: '16–55 mm', aperture: 'f/2.8', weightG: 410 }),
  lens('fuji-xf-23-14-wr', 'Fujifilm', 'XF 23 mm F1.4 R LM WR', [80, 850], { mount: 'Fujifilm X', imageCircle: 'APS-C', filterThreadMm: 58, focalLength: '23 mm', aperture: 'f/1.4', weightG: 375 }),
  lens('fuji-xf-33-14', 'Fujifilm', 'XF 33 mm F1.4 R LM WR', [78, 750], { mount: 'Fujifilm X', imageCircle: 'APS-C', filterThreadMm: 58, focalLength: '33 mm', aperture: 'f/1.4', weightG: 360 }),
  lens('fuji-xf-70-300', 'Fujifilm', 'XF 70–300 mm F4–5.6 R LM OIS WR', [74, 800], { mount: 'Fujifilm X', imageCircle: 'APS-C', filterThreadMm: 67, focalLength: '70–300 mm', aperture: 'f/4–5.6', weightG: 580 }),
  lens('viltrox-af-75-12-x', 'Viltrox', 'AF 75 mm F1.2 XF', [72, 500], { mount: 'Fujifilm X', imageCircle: 'APS-C', filterThreadMm: 67, focalLength: '75 mm', aperture: 'f/1.2', weightG: 590 }),
  lens('sigma-18-50-f28-x', 'Sigma', '18–50 mm F2.8 DC DN (X)', [66, 550], { mount: 'Fujifilm X', imageCircle: 'APS-C', filterThreadMm: 55, focalLength: '18–50 mm', aperture: 'f/2.8', weightG: 290 }),
  lens('fuji-xf-18-55', 'Fujifilm', 'XF 18–55 mm F2.8–4 R LM OIS', [58, 550], { mount: 'Fujifilm X', imageCircle: 'APS-C', filterThreadMm: 58, focalLength: '18–55 mm', aperture: 'f/2.8–4', weightG: 310 }),
  lens('fuji-xf-27-28-wr', 'Fujifilm', 'XF 27 mm F2.8 R WR', [50, 400], { mount: 'Fujifilm X', imageCircle: 'APS-C', filterThreadMm: 39, focalLength: '27 mm', aperture: 'f/2.8', weightG: 84 }),

  // ── MFT und Leica L ─────────────────────────────────────────────────────
  lens('panasonic-10-25-f17', 'Panasonic', 'LEICA DG 10–25 mm f/1.7', [88, 1600], { mount: 'MFT', imageCircle: 'MFT', filterThreadMm: 77, focalLength: '10–25 mm', aperture: 'f/1.7', weightG: 690 }),
  lens('om-40-150-f28', 'OM System', 'M.Zuiko 40–150 mm F2.8 PRO', [86, 1300], { mount: 'MFT', imageCircle: 'MFT', filterThreadMm: 72, focalLength: '40–150 mm', aperture: 'f/2.8', weightG: 760 }),
  lens('om-12-40-f28-ii', 'OM System', 'M.Zuiko 12–40 mm F2.8 PRO II', [80, 900], { mount: 'MFT', imageCircle: 'MFT', filterThreadMm: 62, focalLength: '12–40 mm', aperture: 'f/2.8', weightG: 382 }),
  lens('panasonic-leica-12-60', 'Panasonic', 'LEICA DG 12–60 mm f/2.8–4', [72, 850], { mount: 'MFT', imageCircle: 'MFT', filterThreadMm: 62, focalLength: '12–60 mm', aperture: 'f/2.8–4', weightG: 320 }),
  lens('panasonic-25-17', 'Panasonic', 'Lumix G 25 mm f/1.7 ASPH.', [50, 200], { mount: 'MFT', imageCircle: 'MFT', filterThreadMm: 46, focalLength: '25 mm', aperture: 'f/1.7', weightG: 125 }),
  lens('sigma-24-70-dgdn-ii-l', 'Sigma', '24–70 mm F2.8 DG DN II Art (L)', [82, 1050], { mount: 'Leica L', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '24–70 mm', aperture: 'f/2.8', weightG: 745 }),
  lens('panasonic-s-20-60', 'Panasonic', 'Lumix S 20–60 mm f/3.5–5.6', [66, 550], { mount: 'Leica L', imageCircle: 'Vollformat', filterThreadMm: 67, focalLength: '20–60 mm', aperture: 'f/3.5–5.6', weightG: 350 }),
  lens('pentax-da-18-135', 'Pentax', 'smc DA 18–135 mm F3.5–5.6 WR', [50, 450, undefined, 'auslauf'], { mount: 'Pentax K', imageCircle: 'APS-C', filterThreadMm: 62, focalLength: '18–135 mm', aperture: 'f/3.5–5.6', weightG: 405 }),
];

const accessories: Gear[] = [
  // ── Bajonett-Adapter ────────────────────────────────────────────────────
  adapter('canon-ef-eos-r', 'Canon', 'Bajonett-Adapter EF-EOS R', [60, 100], { mountFrom: 'Canon EF', mountTo: 'Canon RF', autofocus: true }),
  adapter('nikon-ftz-ii', 'Nikon', 'FTZ II', [60, 230], { mountFrom: 'Nikon F', mountTo: 'Nikon Z', autofocus: true }),
  adapter('viltrox-ef-e5', 'Viltrox', 'EF-E5 (EF an Sony E)', [55, 130], { mountFrom: 'Canon EF', mountTo: 'Sony E', autofocus: true }),
  adapter('sigma-mc-21', 'Sigma', 'MC-21 (EF an L-Mount)', [55, 220], { mountFrom: 'Canon EF', mountTo: 'Leica L', autofocus: true }),
  adapter('sony-la-ea5', 'Sony', 'LA-EA5', [55, 550, undefined, 'auslauf'], { mountFrom: 'Sony A', mountTo: 'Sony E', autofocus: true }),
  adapter('ttartisan-m-e', 'TTArtisan', 'Adapter Leica M an Sony E', [30, 60], { mountFrom: 'Leica M', mountTo: 'Sony E', autofocus: false }),

  // ── Filter und Ringe ────────────────────────────────────────────────────
  filter('bw-cpl-77', 'B+W', 'Master CPL 77 mm', [80, 190], { threadMm: 77, filterType: 'Polfilter' }),
  filter('kase-cpl-82', 'Kase', 'Wolverine CPL 82 mm', [78, 150], { threadMm: 82, filterType: 'Polfilter' }),
  filter('hoya-cpl-67', 'Hoya', 'Fusion One Next CPL 67 mm', [66, 90], { threadMm: 67, filterType: 'Polfilter' }),
  filter('haida-nd1000-82', 'Haida', 'NanoPro ND1000 82 mm', [70, 90], { threadMm: 82, filterType: 'ND' }),
  filter('kf-vnd-82', 'K&F Concept', 'Nano-X Variabler ND 82 mm', [62, 100], { threadMm: 82, filterType: 'Variabler ND' }),
  filter('kf-vnd-67', 'K&F Concept', 'Nano-X Variabler ND 67 mm', [60, 80], { threadMm: 67, filterType: 'Variabler ND' }),
  filter('hoya-uv-82', 'Hoya', 'Fusion One Next UV 82 mm', [55, 70], { threadMm: 82, filterType: 'UV / Schutz' }),
  filter('nisi-uv-72', 'NiSi', 'Pro Nano UV 72 mm', [54, 55], { threadMm: 72, filterType: 'UV / Schutz' }),
  ring('stepup-67-82', 'K&F Concept', 'Step-up-Ring 67 → 82 mm', [40, 12], { fromMm: 67, toMm: 82 }),
  ring('stepup-72-82', 'K&F Concept', 'Step-up-Ring 72 → 82 mm', [40, 12], { fromMm: 72, toMm: 82 }),
  ring('stepup-77-82', 'K&F Concept', 'Step-up-Ring 77 → 82 mm', [40, 12], { fromMm: 77, toMm: 82 }),
  ring('stepup-55-67', 'K&F Concept', 'Step-up-Ring 55 → 67 mm', [40, 10], { fromMm: 55, toMm: 67 }),

  // ── Speicherkarten ──────────────────────────────────────────────────────
  card('angelbird-cfexpress-b-512', 'Angelbird', 'AV PRO CFexpress Type B 512 GB', [90, 400], { cardType: 'CFexpress Type B', capacityGb: 512, speedMBs: 1480 }),
  card('prograde-cfexpress-b-512', 'ProGrade Digital', 'CFexpress 4.0 Type B 512 GB', [88, 350], { cardType: 'CFexpress Type B', capacityGb: 512, speedMBs: 1600 }),
  card('sandisk-extreme-pro-cfexpress-b', 'SanDisk', 'Extreme PRO CFexpress Type B 256 GB', [86, 250], { cardType: 'CFexpress Type B', capacityGb: 256, speedMBs: 1400 }),
  card('sony-tough-cfexpress-a', 'Sony', 'CEA-G160T CFexpress Type A 160 GB', [85, 300], { cardType: 'CFexpress Type A', capacityGb: 160, speedMBs: 690 }),
  card('lexar-cfexpress-a-gold', 'Lexar', 'Professional GOLD CFexpress Type A 160 GB', [82, 220], { cardType: 'CFexpress Type A', capacityGb: 160, speedMBs: 800 }),
  card('sandisk-extreme-pro-sd-uhs-ii', 'SanDisk', 'Extreme PRO SDXC UHS-II 128 GB', [80, 90], { cardType: 'SD UHS-II', capacityGb: 128, speedMBs: 260 }),
  card('lexar-2000x-sd-256', 'Lexar', 'Professional 2000x SDXC UHS-II 256 GB', [78, 130], { cardType: 'SD UHS-II', capacityGb: 256, speedMBs: 260 }),
  card('kingston-react-plus-sd', 'Kingston', 'Canvas React Plus SDXC UHS-II 128 GB', [74, 100], { cardType: 'SD UHS-II', capacityGb: 128, speedMBs: 260 }),
  card('sandisk-extreme-sd-uhs-i', 'SanDisk', 'Extreme SDXC UHS-I 128 GB', [45, 30], { cardType: 'SD UHS-I', capacityGb: 128, speedMBs: 90 }),
  card('samsung-pro-plus-microsd', 'Samsung', 'PRO Plus microSDXC 256 GB', [42, 30], { cardType: 'microSD UHS-I', capacityGb: 256, speedMBs: 130 }),

  // ── Blitze ──────────────────────────────────────────────────────────────
  flash('sony-hvl-f60rm2', 'Sony', 'HVL-F60RM2', [88, 600], { shoe: MI, ttl: 'Sony', guideNumber: 60 }),
  flash('canon-speedlite-el-5', 'Canon', 'Speedlite EL-5', [85, 650], { shoe: ISO, ttl: 'Canon E-TTL II', guideNumber: 60 }),
  flash('godox-v1pro-s', 'Godox', 'V1Pro S (Sony)', [75, 300], { shoe: MI, ttl: 'Sony', guideNumber: 76 }),
  flash('godox-v1pro-c', 'Godox', 'V1Pro C (Canon)', [75, 300], { shoe: ISO, ttl: 'Canon E-TTL II', guideNumber: 76 }),
  flash('godox-v1pro-n', 'Godox', 'V1Pro N (Nikon)', [75, 300], { shoe: ISO, ttl: 'Nikon i-TTL', guideNumber: 76 }),
  flash('godox-v1pro-f', 'Godox', 'V1Pro F (Fujifilm)', [75, 300], { shoe: ISO, ttl: 'Fujifilm TTL', guideNumber: 76 }),
  flash('godox-ad200pro-ii', 'Godox', 'AD200Pro II', [70, 350], { shoe: ISO, ttl: 'manuell', guideNumber: 60 }),
  flash('godox-tt600', 'Godox', 'TT600', [40, 70], { shoe: ISO, ttl: 'manuell', guideNumber: 60 }),

  // ── Stative ─────────────────────────────────────────────────────────────
  tripod('gitzo-gt2545t', 'Gitzo', 'Traveler Series 2 GT2545T', [90, 900], { screw: '1/4"-20', maxLoadKg: 12, weightG: 1450 }),
  tripod('pd-travel-tripod-carbon', 'Peak Design', 'Travel Tripod (Carbon)', [86, 650], { screw: '1/4"-20', maxLoadKg: 9.1, weightG: 1290 }),
  tripod('pd-travel-tripod-alu', 'Peak Design', 'Travel Tripod (Aluminium)', [80, 380], { screw: '1/4"-20', maxLoadKg: 9.1, weightG: 1560 }),
  tripod('sirui-am-284', 'Sirui', 'AM-284 Carbon', [74, 250], { screw: '1/4"-20', maxLoadKg: 15, weightG: 1400 }),
  tripod('manfrotto-befree-advanced', 'Manfrotto', 'Befree Advanced', [70, 200], { screw: '1/4"-20', maxLoadKg: 8, weightG: 1550 }),
  tripod('manfrotto-190go-ohne-kopf', 'Manfrotto', '190go! (ohne Kopf)', [68, 200], { screw: '3/8"-16', maxLoadKg: 7, weightG: 1600 }),
  tripod('benro-slim-travel', 'Benro', 'Slim Travel Carbon', [56, 150], { screw: '1/4"-20', maxLoadKg: 4, weightG: 1000 }),
  tripod('rollei-compact-traveler', 'Rollei', 'Compact Traveler Mini M-1', [25, 40], { screw: '1/4"-20', maxLoadKg: 2, weightG: 400 }),

  // ── Akkus ───────────────────────────────────────────────────────────────
  battery('sony-np-fz100', 'Sony', 'NP-FZ100', [70, 80], { model: 'NP-FZ100', capacityMah: 2280 }),
  battery('patona-np-fz100', 'Patona', 'Platinum NP-FZ100', [55, 35], { model: 'NP-FZ100', capacityMah: 2250 }),
  battery('sony-np-fw50', 'Sony', 'NP-FW50', [55, 55, undefined, 'auslauf'], { model: 'NP-FW50', capacityMah: 1020 }),
  battery('canon-lp-e6nh', 'Canon', 'LP-E6NH', [70, 80], { model: 'LP-E6NH', capacityMah: 2130 }),
  battery('canon-lp-e6p', 'Canon', 'LP-E6P', [74, 100], { model: 'LP-E6P', capacityMah: 2130 }),
  battery('canon-lp-e17', 'Canon', 'LP-E17', [60, 60], { model: 'LP-E17', capacityMah: 1040 }),
  battery('nikon-en-el15c', 'Nikon', 'EN-EL15c', [70, 75], { model: 'EN-EL15c', capacityMah: 2280 }),
  battery('nikon-en-el25', 'Nikon', 'EN-EL25', [60, 65], { model: 'EN-EL25', capacityMah: 1120 }),
  battery('fuji-np-w235', 'Fujifilm', 'NP-W235', [70, 80], { model: 'NP-W235', capacityMah: 2200 }),
  battery('fuji-np-w126s', 'Fujifilm', 'NP-W126S', [58, 60], { model: 'NP-W126S', capacityMah: 1260 }),
  battery('panasonic-dmw-blk22', 'Panasonic', 'DMW-BLK22', [68, 85], { model: 'DMW-BLK22', capacityMah: 2200 }),
  battery('om-blx-1', 'OM System', 'BLX-1', [68, 95], { model: 'BLX-1', capacityMah: 2280 }),
];

/**
 * Neuzugänge tragen den Tag, an dem sie in den Katalog kamen, und erscheinen
 * dadurch für drei Wochen unter „Neuheiten".
 */
const neuzugaenge: Gear[] = addedOn('2026-08-18', [
  body('sigma-bf', 'Sigma', 'BF', [78, 2200, 2025], { mount: 'Leica L', sensor: 'Vollformat', cardSlots: [], shoe: ISO, ttl: 'Panasonic TTL', battery: 'BP-81', weightG: 446 }),
  body('panasonic-s1ii', 'Panasonic', 'Lumix S1II', [86, 3200, 2025], { mount: 'Leica L', sensor: 'Vollformat', cardSlots: SD2_CFB, shoe: ISO, ttl: 'Panasonic TTL', battery: 'DMW-BLK22', weightG: 800 }),
  lens('sony-fe-16-25-f28-g', 'Sony', 'FE 16–25 mm F2.8 G', [84, 1400, 2024], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 67, focalLength: '16–25 mm', aperture: 'f/2.8', weightG: 409 }),
  lens('viltrox-af-135-18-lab', 'Viltrox', 'AF 135 mm F1.8 LAB (E)', [86, 900, 2024], { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 82, focalLength: '135 mm', aperture: 'f/1.8', weightG: 1260 }),
]);

export const cameraCatalog: Gear[] = [...bodies, ...lenses, ...accessories, ...neuzugaenge];
