import { addedOn, category } from './define';
import type { Gear } from '../domain/types';

/**
 * Akku- und Handwerkzeug quer über die verbreiteten Systeme. Der eine Punkt,
 * der hier immer wieder Geld kostet, ist die Akkuplattform: sie ist pro System
 * eigen, auch bei gleicher Spannung und gleichem Hersteller.
 */

const tool = category('tools', 'power-tool');
const battery = category('tools', 'tool-battery');
const charger = category('tools', 'charger');
const bit = category('tools', 'drill-bit');
const blade = category('tools', 'saw-blade');
const ratchet = category('tools', 'ratchet');
const socket = category('tools', 'socket');
const driveAdapter = category('tools', 'drive-adapter');

const BOSCH_PRO = 'Bosch Professional 18V';
const BOSCH_PRO12 = 'Bosch Professional 12V';
const BOSCH_HOME = 'Bosch Home & Garden 18V';
const LXT = 'Makita LXT 18V';
const XGT = 'Makita XGT 40V';
const XR = 'DeWalt XR 18V';
const M18 = 'Milwaukee M18';
const M12 = 'Milwaukee M12';
const PXC = 'Einhell Power X-Change 18V';
const CAS = 'Metabo CAS 18V';
const FESTOOL = 'Festool 18V';
const ONEPLUS = 'Ryobi ONE+ 18V';
const PARKSIDE = 'Parkside X 20 V Team';

const CHUCK = 'Schnellspannfutter';
const HEX = '1/4" Innensechskant';
const SDS = 'SDS-plus';
const CIRCULAR = 'Kreissägeblatt';
const JIG = 'T-Schaft';
const SABRE = 'Säbelsäge (Universalschaft)';
const STARLOCK = 'Multitool (Starlock)';
const DISC = 'Trenn-/Schruppscheibe';

const powerTools: Gear[] = [
  // ── Bosch Professional ──────────────────────────────────────────────────
  tool('bosch-gsr-18v-55', 'Bosch Professional', 'GSR 18V-55 Akku-Bohrschrauber', [70, 150], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('bosch-gsb-18v-90c', 'Bosch Professional', 'GSB 18V-90 C Schlagbohrschrauber', [84, 250], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('bosch-gdx-18v-210c', 'Bosch Professional', 'GDX 18V-210 C Drehschlagschrauber', [80, 230], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    accessoryMount: HEX,
  }),
  tool('bosch-gbh-18v-26', 'Bosch Professional', 'GBH 18V-26 Bohrhammer', [80, 300], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    accessoryMount: SDS,
  }),
  tool('bosch-gks-18v-68', 'Bosch Professional', 'GKS 18V-68 GC Handkreissäge', [82, 340], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    accessoryMount: CIRCULAR,
    bladeDiameterMm: 190,
    bladeBoreMm: 30,
  }),
  tool('bosch-gst-18v-155', 'Bosch Professional', 'GST 18V-155 BC Stichsäge', [78, 280], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    accessoryMount: JIG,
  }),
  tool('bosch-gsa-18v-32', 'Bosch Professional', 'GSA 18V-32 Säbelsäge', [74, 250], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    accessoryMount: SABRE,
  }),
  tool('bosch-gws-18v-10', 'Bosch Professional', 'GWS 18V-10 Winkelschleifer', [76, 200], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    accessoryMount: DISC,
    bladeDiameterMm: 125,
    bladeBoreMm: 22.23,
  }),
  tool('bosch-gop-18v-28', 'Bosch Professional', 'GOP 18V-28 Multi-Cutter', [72, 260], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    accessoryMount: STARLOCK,
  }),
  tool('bosch-gsr-12v-35', 'Bosch Professional', 'GSR 12V-35 Bohrschrauber', [62, 130], {
    batterySystem: BOSCH_PRO12,
    voltageV: 12,
    accessoryMount: CHUCK,
  }),

  // ── Makita ──────────────────────────────────────────────────────────────
  tool('makita-dhp486', 'Makita', 'DHP486 Schlagbohrschrauber', [76, 220], {
    batterySystem: LXT,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('makita-dhp482', 'Makita', 'DHP482 Schlagbohrschrauber', [62, 130], {
    batterySystem: LXT,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('makita-dtd173', 'Makita', 'DTD173 Schlagschrauber', [74, 190], {
    batterySystem: LXT,
    voltageV: 18,
    accessoryMount: HEX,
  }),
  tool('makita-dhr243', 'Makita', 'DHR243 Bohrhammer', [76, 280], {
    batterySystem: LXT,
    voltageV: 18,
    accessoryMount: SDS,
  }),
  tool('makita-dhs680', 'Makita', 'DHS680 Handkreissäge', [72, 250], {
    batterySystem: LXT,
    voltageV: 18,
    accessoryMount: CIRCULAR,
    bladeDiameterMm: 165,
    bladeBoreMm: 20,
  }),
  tool('makita-djv182', 'Makita', 'DJV182 Stichsäge', [72, 240], {
    batterySystem: LXT,
    voltageV: 18,
    accessoryMount: JIG,
  }),
  tool('makita-dga504', 'Makita', 'DGA504 Winkelschleifer', [70, 180], {
    batterySystem: LXT,
    voltageV: 18,
    accessoryMount: DISC,
    bladeDiameterMm: 125,
    bladeBoreMm: 22.23,
  }),
  tool('makita-hp001g', 'Makita', 'HP001G Schlagbohrschrauber (XGT)', [86, 330], {
    batterySystem: XGT,
    voltageV: 40,
    accessoryMount: CHUCK,
  }),
  tool('makita-hs003g', 'Makita', 'HS003G Handkreissäge (XGT)', [88, 420], {
    batterySystem: XGT,
    voltageV: 40,
    accessoryMount: CIRCULAR,
    bladeDiameterMm: 190,
    bladeBoreMm: 30,
  }),

  // ── DeWalt, Milwaukee, Metabo, Festool ──────────────────────────────────
  tool('dewalt-dcd800', 'DeWalt', 'DCD800 Bohrschrauber', [68, 160], {
    batterySystem: XR,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('dewalt-dcf850', 'DeWalt', 'DCF850 Schlagschrauber', [74, 180], {
    batterySystem: XR,
    voltageV: 18,
    accessoryMount: HEX,
  }),
  tool('dewalt-dch273', 'DeWalt', 'DCH273 Bohrhammer', [76, 300], {
    batterySystem: XR,
    voltageV: 18,
    accessoryMount: SDS,
  }),
  tool('milwaukee-m18-fpd3', 'Milwaukee', 'M18 FPD3 Schlagbohrschrauber', [86, 280], {
    batterySystem: M18,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('milwaukee-m18-fid3', 'Milwaukee', 'M18 FID3 Schlagschrauber', [84, 250], {
    batterySystem: M18,
    voltageV: 18,
    accessoryMount: HEX,
  }),
  tool('milwaukee-m18-fcs66', 'Milwaukee', 'M18 FCS66 Handkreissäge', [86, 420], {
    batterySystem: M18,
    voltageV: 18,
    accessoryMount: CIRCULAR,
    bladeDiameterMm: 190,
    bladeBoreMm: 30,
  }),
  tool('milwaukee-m12-fpd2', 'Milwaukee', 'M12 FPD2 Schlagbohrschrauber', [72, 200], {
    batterySystem: M12,
    voltageV: 12,
    accessoryMount: CHUCK,
  }),
  tool('metabo-bs-18-ltx', 'Metabo', 'BS 18 LTX-3 BL Q I Bohrschrauber', [80, 300], {
    batterySystem: CAS,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('festool-tpc-18-4', 'Festool', 'TPC 18/4 QUADRIVE Bohrschrauber', [90, 450], {
    batterySystem: FESTOOL,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('festool-hkc-55', 'Festool', 'HKC 55 Handkreissäge', [92, 700], {
    batterySystem: FESTOOL,
    voltageV: 18,
    accessoryMount: CIRCULAR,
    bladeDiameterMm: 160,
    bladeBoreMm: 20,
  }),

  // ── Heimwerker-Systeme ──────────────────────────────────────────────────
  tool('bosch-advancedimpact-18', 'Bosch Home & Garden', 'AdvancedImpact 18', [38, 100], {
    batterySystem: BOSCH_HOME,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('bosch-universalimpact-18v', 'Bosch Home & Garden', 'UniversalImpact 18V-60', [42, 130], {
    batterySystem: BOSCH_HOME,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('einhell-te-cd-18', 'Einhell', 'TE-CD 18/48 Li Bohrschrauber', [40, 70], {
    batterySystem: PXC,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('einhell-te-cs-18-190', 'Einhell', 'TE-CS 18/190 Li Handkreissäge', [44, 110], {
    batterySystem: PXC,
    voltageV: 18,
    accessoryMount: CIRCULAR,
    bladeDiameterMm: 190,
    bladeBoreMm: 30,
  }),
  tool('ryobi-r18pd7', 'Ryobi', 'R18PD7 Schlagbohrschrauber', [52, 120], {
    batterySystem: ONEPLUS,
    voltageV: 18,
    accessoryMount: CHUCK,
  }),
  tool('parkside-pabs-20-li', 'Parkside', 'PABS 20-Li Akku-Bohrschrauber', [32, 60], {
    batterySystem: PARKSIDE,
    voltageV: 20,
    accessoryMount: CHUCK,
  }),
];

const batteries: Gear[] = [
  battery('bosch-procore-18v-12', 'Bosch Professional', 'ProCORE18V 12.0 Ah', [92, 220], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    capacityAh: 12,
  }),
  battery('bosch-procore-18v-8', 'Bosch Professional', 'ProCORE18V 8.0 Ah', [85, 150], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    capacityAh: 8,
  }),
  battery('bosch-procore-18v-4', 'Bosch Professional', 'ProCORE18V 4.0 Ah', [72, 95], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    capacityAh: 4,
  }),
  battery('bosch-gba-18v-4', 'Bosch Professional', 'GBA 18V 4.0 Ah', [60, 70], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    capacityAh: 4,
  }),
  battery('bosch-gba-18v-2', 'Bosch Professional', 'GBA 18V 2.0 Ah', [45, 45], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    capacityAh: 2,
  }),
  battery('bosch-gba-12v-3', 'Bosch Professional', 'GBA 12V 3.0 Ah', [50, 55], {
    batterySystem: BOSCH_PRO12,
    voltageV: 12,
    capacityAh: 3,
  }),
  battery('makita-bl1860b', 'Makita', 'BL1860B 6.0 Ah', [80, 110], {
    batterySystem: LXT,
    voltageV: 18,
    capacityAh: 6,
  }),
  battery('makita-bl1850b', 'Makita', 'BL1850B 5.0 Ah', [70, 90], {
    batterySystem: LXT,
    voltageV: 18,
    capacityAh: 5,
  }),
  battery('makita-bl1830b', 'Makita', 'BL1830B 3.0 Ah', [55, 60], {
    batterySystem: LXT,
    voltageV: 18,
    capacityAh: 3,
  }),
  battery('makita-bl4040', 'Makita', 'BL4040 4.0 Ah (XGT)', [82, 130], {
    batterySystem: XGT,
    voltageV: 40,
    capacityAh: 4,
  }),
  battery('dewalt-dcb546', 'DeWalt', 'DCB546 FlexVolt 6.0/2.0 Ah', [84, 150], {
    batterySystem: XR,
    voltageV: 18,
    capacityAh: 6,
  }),
  battery('dewalt-dcb184', 'DeWalt', 'DCB184 5.0 Ah', [68, 90], {
    batterySystem: XR,
    voltageV: 18,
    capacityAh: 5,
  }),
  battery('milwaukee-m18-b5', 'Milwaukee', 'M18 B5 5.0 Ah', [72, 100], {
    batterySystem: M18,
    voltageV: 18,
    capacityAh: 5,
  }),
  battery('milwaukee-m18-hb8', 'Milwaukee', 'M18 HB8 High Output 8.0 Ah', [88, 190], {
    batterySystem: M18,
    voltageV: 18,
    capacityAh: 8,
  }),
  battery('milwaukee-m12-b4', 'Milwaukee', 'M12 B4 4.0 Ah', [60, 90], {
    batterySystem: M12,
    voltageV: 12,
    capacityAh: 4,
  }),
  battery('metabo-lihd-55', 'Metabo', 'LiHD 5.5 Ah', [80, 140], {
    batterySystem: CAS,
    voltageV: 18,
    capacityAh: 5.5,
  }),
  battery('festool-bp18-5-asi', 'Festool', 'BP 18 Li 5.0 ASI', [82, 160], {
    batterySystem: FESTOOL,
    voltageV: 18,
    capacityAh: 5,
  }),
  battery('einhell-pxc-4ah', 'Einhell', 'Power X-Change 4.0 Ah', [45, 45], {
    batterySystem: PXC,
    voltageV: 18,
    capacityAh: 4,
  }),
  battery('ryobi-rb1840x', 'Ryobi', 'RB1840X 4.0 Ah', [50, 60], {
    batterySystem: ONEPLUS,
    voltageV: 18,
    capacityAh: 4,
  }),
  battery('bosch-pba-18v-25', 'Bosch Home & Garden', 'PBA 18V 2.5 Ah', [35, 45], {
    batterySystem: BOSCH_HOME,
    voltageV: 18,
    capacityAh: 2.5,
  }),
  battery('parkside-pap-20-a3', 'Parkside', 'PAP 20 A3 4.0 Ah', [30, 30], {
    batterySystem: PARKSIDE,
    voltageV: 20,
    capacityAh: 4,
  }),
];

const chargers: Gear[] = [
  charger('bosch-gal-18v-160c', 'Bosch Professional', 'GAL 18V-160 C', [80, 130], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
  }),
  charger('bosch-gal-18v-40', 'Bosch Professional', 'GAL 18V-40', [65, 60], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
  }),
  charger('bosch-gal-12v-40', 'Bosch Professional', 'GAL 12V-40', [55, 45], {
    batterySystem: BOSCH_PRO12,
    voltageV: 12,
  }),
  charger('makita-dc18rd', 'Makita', 'DC18RD Doppel-Ladegerät', [76, 110], {
    batterySystem: LXT,
    voltageV: 18,
  }),
  charger('makita-dc18rc', 'Makita', 'DC18RC Schnellladegerät', [65, 60], {
    batterySystem: LXT,
    voltageV: 18,
  }),
  charger('makita-dc40ra', 'Makita', 'DC40RA (XGT)', [72, 110], {
    batterySystem: XGT,
    voltageV: 40,
  }),
  charger('dewalt-dcb115', 'DeWalt', 'DCB115', [60, 50], { batterySystem: XR, voltageV: 18 }),
  charger('milwaukee-m12-18c', 'Milwaukee', 'M12-18C', [66, 70], {
    batterySystem: M18,
    voltageV: 18,
  }),
  charger('metabo-asc-55', 'Metabo', 'ASC 55', [70, 70], { batterySystem: CAS, voltageV: 18 }),
  charger('festool-scm-18', 'Festool', 'SCA 8 Schnellladegerät', [72, 130], {
    batterySystem: FESTOOL,
    voltageV: 18,
  }),
  charger('einhell-pxc-twincharger', 'Einhell', 'Power X-Twincharger 3 A', [48, 40], {
    batterySystem: PXC,
    voltageV: 18,
  }),
  charger('bosch-al-1830-cv', 'Bosch Home & Garden', 'AL 1830 CV', [45, 40], {
    batterySystem: BOSCH_HOME,
    voltageV: 18,
  }),
];

const bits: Gear[] = [
  bit('bosch-sds-plus-7x-set', 'Bosch', 'EXPERT SDS plus-7X Hammerbohrer-Set', [78, 60], {
    shank: SDS,
    diameterMm: 8,
  }),
  bit('bosch-sds-plus-5x-set', 'Bosch', 'SDS plus-5X Hammerbohrer-Set', [60, 35], {
    shank: SDS,
    diameterMm: 8,
  }),
  bit('makita-sds-plus-set', 'Makita', 'SDS-Plus Bohrer-Set (5-teilig)', [58, 30], {
    shank: SDS,
    diameterMm: 8,
  }),
  bit('wera-bit-check-30', 'Wera', 'Bit-Check 30 Wood', [70, 45], { shank: '1/4" Sechskant' }),
  bit('wera-bit-check-universal', 'Wera', 'Bit-Check 30 Universal 1', [72, 50], {
    shank: '1/4" Sechskant',
  }),
  bit(
    'bosch-multiconstruction-hex',
    'Bosch',
    'EXPERT MultiConstruction Bohrer (Sechskant)',
    [65, 40],
    { shank: '1/4" Sechskant', diameterMm: 6 },
  ),
  bit('bosch-robustline-hss-set', 'Bosch', 'Robust Line HSS-Metallbohrer-Set', [55, 30], {
    shank: 'Rundschaft',
    diameterMm: 5,
  }),
  bit('fisch-forstner-set', 'Fisch Tools', 'Forstnerbohrer-Set', [64, 70], {
    shank: 'Rundschaft',
    diameterMm: 25,
  }),
  bit('bosch-selfcut-speed', 'Bosch', 'Self Cut Speed Flachfräsbohrer', [58, 25], {
    shank: '1/4" Sechskant',
    diameterMm: 20,
  }),
  bit('heller-cerammaster', 'Heller', 'CeramMaster Fliesenbohrer', [56, 20], {
    shank: 'Rundschaft',
    diameterMm: 6,
  }),
];

const blades: Gear[] = [
  blade('bosch-expert-wood-190-30', 'Bosch', 'EXPERT for Wood 190 × 30 mm', [70, 40], {
    mount: CIRCULAR,
    diameterMm: 190,
    boreMm: 30,
    teeth: 24,
  }),
  blade('bosch-expert-multimaterial-190', 'Bosch', 'EXPERT MultiMaterial 190 × 30 mm', [78, 60], {
    mount: CIRCULAR,
    diameterMm: 190,
    boreMm: 30,
    teeth: 54,
  }),
  blade('bosch-expert-wood-165-20', 'Bosch', 'EXPERT for Wood 165 × 20 mm', [68, 35], {
    mount: CIRCULAR,
    diameterMm: 165,
    boreMm: 20,
    teeth: 24,
  }),
  blade('makita-specialized-165-20', 'Makita', 'Specialized 165 × 20 mm, 48 Zähne', [72, 40], {
    mount: CIRCULAR,
    diameterMm: 165,
    boreMm: 20,
    teeth: 48,
  }),
  blade('festool-hw-160-20', 'Festool', 'HW 160 × 20 mm Feinzahn', [80, 70], {
    mount: CIRCULAR,
    diameterMm: 160,
    boreMm: 20,
    teeth: 48,
  }),
  blade('bosch-t144d-set', 'Bosch', 'T 144 D Stichsägeblätter (5er)', [55, 15], { mount: JIG }),
  blade('bosch-t101brf-set', 'Bosch', 'T 101 BRF Stichsägeblätter (5er)', [60, 20], { mount: JIG }),
  blade('bosch-s922bf-set', 'Bosch', 'S 922 BF Säbelsägeblätter (5er)', [62, 25], { mount: SABRE }),
  blade('milwaukee-sawzall-set', 'Milwaukee', 'SAWZALL Säbelsägeblatt-Set', [66, 35], {
    mount: SABRE,
  }),
  blade('bosch-starlock-aiz32', 'Bosch', 'Starlock AIZ 32 APB Tauchsägeblatt', [58, 20], {
    mount: STARLOCK,
  }),
  blade('bosch-expert-trennscheibe-125', 'Bosch', 'EXPERT Metal Trennscheibe 125 mm', [66, 25], {
    mount: DISC,
    diameterMm: 125,
    boreMm: 22.23,
  }),
  blade('bosch-diamantscheibe-125', 'Bosch', 'EXPERT Diamond Trennscheibe 125 mm', [78, 45], {
    mount: DISC,
    diameterMm: 125,
    boreMm: 22.23,
  }),
  blade('bosch-schruppscheibe-115', 'Bosch', 'Schruppscheibe Metall 115 mm', [50, 12], {
    mount: DISC,
    diameterMm: 115,
    boreMm: 22.23,
  }),
];

const handTools: Gear[] = [
  ratchet('wera-zyklop-speed-1-4', 'Wera', 'Zyklop Speed 1/4"', [78, 90], { driveSize: '1/4"' }),
  ratchet('wera-zyklop-speed-1-2', 'Wera', 'Zyklop Speed 1/2"', [80, 120], { driveSize: '1/2"' }),
  ratchet('gedore-red-ratchet-1-2', 'Gedore red', 'Umschaltknarre 1/2"', [60, 30], {
    driveSize: '1/2"',
  }),
  ratchet('hazet-ratchet-3-8', 'Hazet', 'Umschaltknarre 3/8"', [72, 70], { driveSize: '3/8"' }),
  ratchet('proxxon-ratchet-1-4', 'Proxxon', 'Umschaltknarre 1/4"', [56, 30], { driveSize: '1/4"' }),
  socket('socket-set-1-2-10-24', 'Gedore red', 'Steckschlüsselsatz 1/2"', [60, 45], {
    driveSize: '1/2"',
    sizeRange: '10–24 mm',
  }),
  socket('socket-set-1-4-4-13', 'Wera', 'Steckschlüsselsatz 1/4"', [60, 40], {
    driveSize: '1/4"',
    sizeRange: '4–13 mm',
  }),
  socket('socket-set-3-8-8-19', 'Hazet', 'Steckschlüsselsatz 3/8"', [66, 60], {
    driveSize: '3/8"',
    sizeRange: '8–19 mm',
  }),
  socket('impact-socket-set-1-2', 'Hazet', 'Schlagschrauber-Nüsse 1/2"', [70, 70], {
    driveSize: '1/2"',
    sizeRange: '10–24 mm',
  }),
  socket('torx-socket-set-1-4', 'Wera', 'TORX-Steckschlüsselsatz 1/4"', [62, 45], {
    driveSize: '1/4"',
    sizeRange: 'T8–T40',
  }),
  driveAdapter('adapter-1-2-to-1-4', 'Hazet', 'Vierkant-Adapter 1/2" → 1/4"', [40, 8], {
    fromDrive: '1/2"',
    toDrive: '1/4"',
  }),
  driveAdapter('adapter-1-2-to-3-8', 'Hazet', 'Vierkant-Adapter 1/2" → 3/8"', [40, 8], {
    fromDrive: '1/2"',
    toDrive: '3/8"',
  }),
  driveAdapter('adapter-1-4-to-3-8', 'Hazet', 'Vierkant-Adapter 1/4" → 3/8"', [40, 8], {
    fromDrive: '1/4"',
    toDrive: '3/8"',
  }),
  driveAdapter('adapter-3-8-to-1-2', 'Gedore red', 'Vierkant-Adapter 3/8" → 1/2"', [38, 7], {
    fromDrive: '3/8"',
    toDrive: '1/2"',
  }),
];

const neuzugaenge: Gear[] = addedOn('2026-08-18', [
  tool(
    'bosch-gsr-18v-150-c',
    'Bosch Professional',
    'GSR 18V-150 C BITURBO Bohrschrauber',
    [90, 400, 2024],
    { batterySystem: BOSCH_PRO, voltageV: 18, accessoryMount: CHUCK },
  ),
  tool('makita-df002g', 'Makita', 'DF002G Bohrschrauber (XGT)', [84, 300, 2023], {
    batterySystem: XGT,
    voltageV: 40,
    accessoryMount: CHUCK,
  }),
  tool('metabo-kh-18-ltx-24', 'Metabo', 'KH 18 LTX BL 24 Quick Bohrhammer', [82, 380, 2023], {
    batterySystem: CAS,
    voltageV: 18,
    accessoryMount: SDS,
  }),
  battery('bosch-procore-18v-55', 'Bosch Professional', 'ProCORE18V 5.5 Ah', [78, 110, 2024], {
    batterySystem: BOSCH_PRO,
    voltageV: 18,
    capacityAh: 5.5,
  }),
]);

export const toolsCatalog: Gear[] = [
  ...powerTools,
  ...batteries,
  ...chargers,
  ...bits,
  ...blades,
  ...handTools,
  ...neuzugaenge,
];
