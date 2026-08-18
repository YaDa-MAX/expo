import { addedOn, category } from './define';
import type { Gear } from '../domain/types';

/**
 * PC-Komponenten, die aktuell im Handel sind, plus die Vorgängergeneration,
 * die als Auslaufmodell oder gebraucht noch überall auftaucht.
 */

const cpu = category('pc', 'cpu');
const board = category('pc', 'motherboard');
const ram = category('pc', 'ram');
const gpu = category('pc', 'gpu');
const psu = category('pc', 'psu');
const pcCase = category('pc', 'case');
const cooler = category('pc', 'cooler');
const ssd = category('pc', 'storage');

const DDR5 = ['DDR5'];
const DDR54 = ['DDR5', 'DDR4'];
const MODERN_SOCKETS = ['AM5', 'AM4', 'LGA1851', 'LGA1700'];
const ATX_FAMILY = ['ATX', 'Micro-ATX', 'Mini-ITX'];

const cpus: Gear[] = [
  cpu('amd-ryzen-9-9950x3d', 'AMD', 'Ryzen 9 9950X3D', [99, 700, 2025], { socket: 'AM5', memoryTypes: DDR5, tdpW: 170, pcieGen: 5, igpu: true }),
  cpu('amd-ryzen-7-9800x3d', 'AMD', 'Ryzen 7 9800X3D', [93, 500, 2024], { socket: 'AM5', memoryTypes: DDR5, tdpW: 120, pcieGen: 5, igpu: true }),
  cpu('amd-ryzen-9-9950x', 'AMD', 'Ryzen 9 9950X', [92, 570, 2024], { socket: 'AM5', memoryTypes: DDR5, tdpW: 170, pcieGen: 5, igpu: true }),
  cpu('intel-core-ultra-9-285k', 'Intel', 'Core Ultra 9 285K', [90, 590, 2024], { socket: 'LGA1851', memoryTypes: DDR5, tdpW: 125, pcieGen: 5, igpu: true }),
  cpu('amd-ryzen-9-9900x', 'AMD', 'Ryzen 9 9900X', [85, 400, 2024], { socket: 'AM5', memoryTypes: DDR5, tdpW: 120, pcieGen: 5, igpu: true }),
  cpu('intel-core-ultra-7-265k', 'Intel', 'Core Ultra 7 265K', [84, 350, 2024], { socket: 'LGA1851', memoryTypes: DDR5, tdpW: 125, pcieGen: 5, igpu: true }),
  cpu('amd-ryzen-7-7800x3d', 'AMD', 'Ryzen 7 7800X3D', [83, 380, 2023, 'auslauf'], { socket: 'AM5', memoryTypes: DDR5, tdpW: 120, pcieGen: 5, igpu: true }),
  cpu('intel-core-i7-14700k', 'Intel', 'Core i7-14700K', [82, 350, 2023, 'auslauf'], { socket: 'LGA1700', memoryTypes: DDR54, tdpW: 125, pcieGen: 5, igpu: true }),
  cpu('intel-core-i5-14600k', 'Intel', 'Core i5-14600K', [76, 250, 2023, 'auslauf'], { socket: 'LGA1700', memoryTypes: DDR54, tdpW: 125, pcieGen: 5, igpu: true }),
  cpu('amd-ryzen-7-9700x', 'AMD', 'Ryzen 7 9700X', [74, 300, 2024], { socket: 'AM5', memoryTypes: DDR5, tdpW: 65, pcieGen: 5, igpu: true }),
  cpu('intel-core-ultra-5-245k', 'Intel', 'Core Ultra 5 245K', [72, 250, 2024], { socket: 'LGA1851', memoryTypes: DDR5, tdpW: 125, pcieGen: 5, igpu: true }),
  cpu('amd-ryzen-5-9600x', 'AMD', 'Ryzen 5 9600X', [68, 230, 2024], { socket: 'AM5', memoryTypes: DDR5, tdpW: 65, pcieGen: 5, igpu: true }),
  cpu('amd-ryzen-7-5800x3d', 'AMD', 'Ryzen 7 5800X3D', [62, 230, 2022, 'auslauf'], { socket: 'AM4', memoryTypes: ['DDR4'], tdpW: 105, pcieGen: 4, igpu: false }),
  cpu('amd-ryzen-5-7600', 'AMD', 'Ryzen 5 7600', [60, 160, 2022], { socket: 'AM5', memoryTypes: DDR5, tdpW: 65, pcieGen: 5, igpu: true }),
  cpu('amd-ryzen-7-5700x3d', 'AMD', 'Ryzen 7 5700X3D', [58, 180, 2024], { socket: 'AM4', memoryTypes: ['DDR4'], tdpW: 105, pcieGen: 4, igpu: false }),
  cpu('intel-core-i5-13400f', 'Intel', 'Core i5-13400F', [54, 140, 2023, 'auslauf'], { socket: 'LGA1700', memoryTypes: DDR54, tdpW: 65, pcieGen: 4, igpu: false }),
  cpu('intel-core-i5-12400f', 'Intel', 'Core i5-12400F', [48, 100, 2022, 'auslauf'], { socket: 'LGA1700', memoryTypes: DDR54, tdpW: 65, pcieGen: 4, igpu: false }),
  cpu('amd-ryzen-5-5600', 'AMD', 'Ryzen 5 5600', [42, 90, 2022, 'auslauf'], { socket: 'AM4', memoryTypes: ['DDR4'], tdpW: 65, pcieGen: 4, igpu: false }),
];

const boards: Gear[] = [
  board('asus-rog-crosshair-x870e-hero', 'ASUS', 'ROG Crosshair X870E Hero', [94, 700], { socket: 'AM5', formFactor: 'ATX', memoryType: 'DDR5', memorySlots: 4, m2Slots: 5, sataPorts: 4, pcieGen: 5, chipset: 'X870E' }),
  board('msi-mag-x870-tomahawk', 'MSI', 'MAG X870 Tomahawk WiFi', [82, 330], { socket: 'AM5', formFactor: 'ATX', memoryType: 'DDR5', memorySlots: 4, m2Slots: 4, sataPorts: 4, pcieGen: 5, chipset: 'X870' }),
  board('asus-rog-strix-b650e-f', 'ASUS', 'ROG Strix B650E-F Gaming WiFi', [78, 250], { socket: 'AM5', formFactor: 'ATX', memoryType: 'DDR5', memorySlots: 4, m2Slots: 4, sataPorts: 4, pcieGen: 5, chipset: 'B650E' }),
  board('gigabyte-b850-aorus-elite', 'Gigabyte', 'B850 AORUS Elite WiFi7', [76, 230], { socket: 'AM5', formFactor: 'ATX', memoryType: 'DDR5', memorySlots: 4, m2Slots: 3, sataPorts: 4, pcieGen: 5, chipset: 'B850' }),
  board('msi-mag-b650-tomahawk', 'MSI', 'MAG B650 Tomahawk WiFi', [70, 190], { socket: 'AM5', formFactor: 'ATX', memoryType: 'DDR5', memorySlots: 4, m2Slots: 3, sataPorts: 6, pcieGen: 4, chipset: 'B650' }),
  board('asrock-b650m-hdv', 'ASRock', 'B650M-HDV/M.2', [45, 110], { socket: 'AM5', formFactor: 'Micro-ATX', memoryType: 'DDR5', memorySlots: 2, m2Slots: 2, sataPorts: 4, pcieGen: 4, chipset: 'B650' }),
  board('asus-prime-a620m-k', 'ASUS', 'PRIME A620M-K', [36, 85], { socket: 'AM5', formFactor: 'Micro-ATX', memoryType: 'DDR5', memorySlots: 2, m2Slots: 1, sataPorts: 4, pcieGen: 4, chipset: 'A620' }),
  board('gigabyte-b650i-ax', 'Gigabyte', 'B650I AORUS Ultra', [80, 280], { socket: 'AM5', formFactor: 'Mini-ITX', memoryType: 'DDR5', memorySlots: 2, m2Slots: 3, sataPorts: 4, pcieGen: 5, chipset: 'B650' }),
  board('asus-rog-strix-b860i', 'ASUS', 'ROG Strix B860-I Gaming WiFi', [78, 300], { socket: 'LGA1851', formFactor: 'Mini-ITX', memoryType: 'DDR5', memorySlots: 2, m2Slots: 2, sataPorts: 4, pcieGen: 5, chipset: 'B860' }),
  board('msi-mag-z890-tomahawk', 'MSI', 'MAG Z890 Tomahawk WiFi', [86, 400], { socket: 'LGA1851', formFactor: 'ATX', memoryType: 'DDR5', memorySlots: 4, m2Slots: 4, sataPorts: 4, pcieGen: 5, chipset: 'Z890' }),
  board('gigabyte-b860-gaming-x', 'Gigabyte', 'B860 GAMING X WIFI6E', [68, 200], { socket: 'LGA1851', formFactor: 'ATX', memoryType: 'DDR5', memorySlots: 4, m2Slots: 3, sataPorts: 4, pcieGen: 5, chipset: 'B860' }),
  board('asus-tuf-z790-plus-wifi', 'ASUS', 'TUF Gaming Z790-PLUS WiFi', [74, 220, undefined, 'auslauf'], { socket: 'LGA1700', formFactor: 'ATX', memoryType: 'DDR5', memorySlots: 4, m2Slots: 4, sataPorts: 4, pcieGen: 5, chipset: 'Z790' }),
  board('msi-pro-b760m-a', 'MSI', 'PRO B760M-A WiFi', [55, 140, undefined, 'auslauf'], { socket: 'LGA1700', formFactor: 'Micro-ATX', memoryType: 'DDR5', memorySlots: 4, m2Slots: 2, sataPorts: 4, pcieGen: 4, chipset: 'B760' }),
  board('asrock-h610m-hdv', 'ASRock', 'H610M-HDV/M.2 R2.0', [30, 80, undefined, 'auslauf'], { socket: 'LGA1700', formFactor: 'Micro-ATX', memoryType: 'DDR4', memorySlots: 2, m2Slots: 1, sataPorts: 4, pcieGen: 4, chipset: 'H610' }),
  board('gigabyte-b550-aorus-elite-v2', 'Gigabyte', 'B550 AORUS Elite V2', [55, 120, undefined, 'auslauf'], { socket: 'AM4', formFactor: 'ATX', memoryType: 'DDR4', memorySlots: 4, m2Slots: 2, sataPorts: 6, pcieGen: 4, chipset: 'B550' }),
  board('asus-rog-strix-x570-e', 'ASUS', 'ROG Strix X570-E Gaming', [66, 200, undefined, 'gebraucht'], { socket: 'AM4', formFactor: 'ATX', memoryType: 'DDR4', memorySlots: 4, m2Slots: 2, sataPorts: 8, pcieGen: 4, chipset: 'X570' }),
];

const memory: Gear[] = [
  ram('gskill-trident-z5-64-6400', 'G.Skill', 'Trident Z5 Neo 64 GB DDR5-6400 CL32', [90, 260], { memoryType: 'DDR5', speedMts: 6400, capacityGb: 64, modules: 2, heightMm: 44 }),
  ram('kingston-fury-beast-ddr5-64', 'Kingston', 'FURY Beast 64 GB DDR5-6000', [86, 200], { memoryType: 'DDR5', speedMts: 6000, capacityGb: 64, modules: 2, heightMm: 35 }),
  ram('gskill-trident-z5-neo-32', 'G.Skill', 'Trident Z5 Neo RGB 32 GB DDR5-6000 CL30', [82, 110], { memoryType: 'DDR5', speedMts: 6000, capacityGb: 32, modules: 2, heightMm: 44 }),
  ram('teamgroup-expert-32-6000', 'TEAMGROUP', 'T-Create Expert 32 GB DDR5-6000 CL30', [78, 95], { memoryType: 'DDR5', speedMts: 6000, capacityGb: 32, modules: 2, heightMm: 33 }),
  ram('corsair-vengeance-lp-32-6000', 'Corsair', 'Vengeance LPX 32 GB DDR5-6000', [74, 100], { memoryType: 'DDR5', speedMts: 6000, capacityGb: 32, modules: 2, heightMm: 34 }),
  ram('crucial-pro-32-5600', 'Crucial', 'Pro 32 GB DDR5-5600', [66, 85], { memoryType: 'DDR5', speedMts: 5600, capacityGb: 32, modules: 2, heightMm: 32 }),
  ram('kingston-fury-beast-16-5200', 'Kingston', 'FURY Beast 16 GB DDR5-5200', [52, 50], { memoryType: 'DDR5', speedMts: 5200, capacityGb: 16, modules: 2, heightMm: 34 }),
  ram('gskill-ripjaws-v-32-3600', 'G.Skill', 'Ripjaws V 32 GB DDR4-3600 CL16', [48, 70, undefined, 'auslauf'], { memoryType: 'DDR4', speedMts: 3600, capacityGb: 32, modules: 2, heightMm: 40 }),
  ram('corsair-vengeance-lpx-ddr4-32', 'Corsair', 'Vengeance LPX 32 GB DDR4-3200', [44, 60, undefined, 'auslauf'], { memoryType: 'DDR4', speedMts: 3200, capacityGb: 32, modules: 2, heightMm: 34 }),
  ram('crucial-ballistix-ddr4-16', 'Crucial', 'Ballistix 16 GB DDR4-3200', [34, 35, undefined, 'gebraucht'], { memoryType: 'DDR4', speedMts: 3200, capacityGb: 16, modules: 2, heightMm: 39 }),
];

const gpus: Gear[] = [
  gpu('nvidia-rtx-5090-fe', 'NVIDIA', 'GeForce RTX 5090 Founders Edition', [99, 2400, 2025], { lengthMm: 304, slots: 2, tdpW: 575, powerConnector: '1× 12V-2x6', recommendedPsuW: 1000, pcieGen: 5 }),
  gpu('asus-rtx-5090-astral', 'ASUS', 'ROG Astral GeForce RTX 5090', [99, 3000, 2025], { lengthMm: 358, slots: 3.8, tdpW: 600, powerConnector: '1× 12V-2x6', recommendedPsuW: 1000, pcieGen: 5 }),
  gpu('nvidia-rtx-5080-tuf', 'ASUS', 'TUF Gaming GeForce RTX 5080', [91, 1300, 2025], { lengthMm: 348, slots: 3.2, tdpW: 360, powerConnector: '1× 12V-2x6', recommendedPsuW: 850, pcieGen: 5 }),
  gpu('amd-rx-9070xt-pulse', 'Sapphire', 'Pulse Radeon RX 9070 XT', [84, 700, 2025], { lengthMm: 320, slots: 2.5, tdpW: 304, powerConnector: '2× 8-Pin', recommendedPsuW: 750, pcieGen: 5 }),
  gpu('nvidia-rtx-5070ti-ventus', 'MSI', 'Ventus 3X GeForce RTX 5070 Ti', [82, 900, 2025], { lengthMm: 305, slots: 2.5, tdpW: 300, powerConnector: '1× 12V-2x6', recommendedPsuW: 750, pcieGen: 5 }),
  gpu('amd-rx-7900xtx-nitro', 'Sapphire', 'NITRO+ Radeon RX 7900 XTX', [82, 900, 2022, 'auslauf'], { lengthMm: 320, slots: 3.2, tdpW: 355, powerConnector: '3× 8-Pin', recommendedPsuW: 850, pcieGen: 4 }),
  gpu('nvidia-rtx-4090-gaming-oc', 'Gigabyte', 'GAMING OC GeForce RTX 4090', [94, 1800, 2022, 'gebraucht'], { lengthMm: 340, slots: 3.5, tdpW: 450, powerConnector: '1× 12V-2x6', recommendedPsuW: 850, pcieGen: 4 }),
  gpu('amd-rx-9070-pulse', 'Sapphire', 'Pulse Radeon RX 9070', [78, 620, 2025], { lengthMm: 300, slots: 2.5, tdpW: 220, powerConnector: '2× 8-Pin', recommendedPsuW: 650, pcieGen: 5 }),
  gpu('nvidia-rtx-5070-ventus', 'MSI', 'Ventus 3X GeForce RTX 5070', [74, 650, 2025], { lengthMm: 300, slots: 2.5, tdpW: 250, powerConnector: '1× 12V-2x6', recommendedPsuW: 650, pcieGen: 5 }),
  gpu('nvidia-rtx-4070-super-eagle', 'Gigabyte', 'EAGLE OC GeForce RTX 4070 SUPER', [72, 600, 2024, 'auslauf'], { lengthMm: 261, slots: 2.5, tdpW: 220, powerConnector: '1× 12V-2x6', recommendedPsuW: 650, pcieGen: 4 }),
  gpu('amd-rx-7800xt-hellhound', 'PowerColor', 'Hellhound Radeon RX 7800 XT', [68, 480, 2023, 'auslauf'], { lengthMm: 305, slots: 2.5, tdpW: 263, powerConnector: '2× 8-Pin', recommendedPsuW: 700, pcieGen: 4 }),
  gpu('nvidia-rtx-5060ti-16', 'ASUS', 'PRIME GeForce RTX 5060 Ti 16 GB', [62, 470, 2025], { lengthMm: 269, slots: 2.5, tdpW: 180, powerConnector: '1× 8-Pin', recommendedPsuW: 600, pcieGen: 5 }),
  gpu('amd-rx-9060xt-16', 'ASRock', 'Steel Legend Radeon RX 9060 XT 16 GB', [58, 400, 2025], { lengthMm: 270, slots: 2.5, tdpW: 160, powerConnector: '1× 8-Pin', recommendedPsuW: 550, pcieGen: 5 }),
  gpu('nvidia-rtx-5060-dual', 'ASUS', 'Dual GeForce RTX 5060', [50, 330, 2025], { lengthMm: 227, slots: 2.5, tdpW: 145, powerConnector: '1× 8-Pin', recommendedPsuW: 550, pcieGen: 5 }),
  gpu('nvidia-rtx-4060-eagle', 'Gigabyte', 'EAGLE OC GeForce RTX 4060', [46, 290, 2023, 'auslauf'], { lengthMm: 272, slots: 2, tdpW: 115, powerConnector: '1× 8-Pin', recommendedPsuW: 450, pcieGen: 4 }),
  gpu('intel-arc-b580', 'Intel', 'Arc B580 Limited Edition', [44, 280, 2024], { lengthMm: 272, slots: 2, tdpW: 190, powerConnector: '1× 8-Pin', recommendedPsuW: 600, pcieGen: 4 }),
  gpu('intel-arc-b570', 'Sparkle', 'Arc B570 GUARDIAN', [38, 230, 2025], { lengthMm: 250, slots: 2, tdpW: 150, powerConnector: '1× 8-Pin', recommendedPsuW: 550, pcieGen: 4 }),
];

const psus: Gear[] = [
  psu('bequiet-dark-power-13-1000', 'be quiet!', 'Dark Power 13 1000 W', [92, 270], { wattageW: 1000, formFactor: 'ATX', connector12v2x6: 1, connectorPcie8: 6 }),
  psu('corsair-rm1000x-shift', 'Corsair', 'RM1000x SHIFT (ATX 3.1)', [88, 210], { wattageW: 1000, formFactor: 'ATX', connector12v2x6: 1, connectorPcie8: 6 }),
  psu('seasonic-vertex-gx-850', 'Seasonic', 'VERTEX GX-850', [84, 160], { wattageW: 850, formFactor: 'ATX', connector12v2x6: 1, connectorPcie8: 4 }),
  psu('bequiet-pure-power-12m-850', 'be quiet!', 'Pure Power 12 M 850 W', [76, 130], { wattageW: 850, formFactor: 'ATX', connector12v2x6: 1, connectorPcie8: 4 }),
  psu('corsair-rm750e', 'Corsair', 'RM750e (ATX 3.1)', [70, 105], { wattageW: 750, formFactor: 'ATX', connector12v2x6: 1, connectorPcie8: 3 }),
  psu('msi-mag-a650bn', 'MSI', 'MAG A650BN', [46, 65], { wattageW: 650, formFactor: 'ATX', connector12v2x6: 0, connectorPcie8: 2 }),
  psu('bequiet-system-power-10-550', 'be quiet!', 'System Power 10 550 W', [40, 60], { wattageW: 550, formFactor: 'ATX', connector12v2x6: 0, connectorPcie8: 2 }),
  psu('corsair-sf1000', 'Corsair', 'SF1000 (SFX)', [90, 240], { wattageW: 1000, formFactor: 'SFX', connector12v2x6: 1, connectorPcie8: 4 }),
  psu('corsair-sf750', 'Corsair', 'SF750 (SFX)', [78, 165], { wattageW: 750, formFactor: 'SFX', connector12v2x6: 1, connectorPcie8: 3 }),
  psu('silverstone-sx700-lpt', 'SilverStone', 'SX700-LPT (SFX-L)', [66, 140], { wattageW: 700, formFactor: 'SFX-L', connector12v2x6: 0, connectorPcie8: 4 }),
];

const cases: Gear[] = [
  pcCase('fractal-torrent', 'Fractal Design', 'Torrent', [86, 200], { formFactors: ['E-ATX', ...ATX_FAMILY], maxGpuLengthMm: 461, maxCoolerHeightMm: 188, psuFormFactors: ['ATX'], radiatorMm: [240, 280, 360] }),
  pcCase('lianli-o11-dynamic-evo', 'Lian Li', 'O11 Dynamic EVO', [80, 170], { formFactors: ['E-ATX', ...ATX_FAMILY], maxGpuLengthMm: 423, maxCoolerHeightMm: 167, psuFormFactors: ['ATX'], radiatorMm: [240, 280, 360] }),
  pcCase('fractal-meshify-2', 'Fractal Design', 'Meshify 2', [78, 160], { formFactors: ['E-ATX', ...ATX_FAMILY], maxGpuLengthMm: 461, maxCoolerHeightMm: 185, psuFormFactors: ['ATX'], radiatorMm: [240, 280, 360] }),
  pcCase('fractal-design-north', 'Fractal Design', 'North', [72, 150], { formFactors: ATX_FAMILY, maxGpuLengthMm: 355, maxCoolerHeightMm: 170, psuFormFactors: ['ATX'], radiatorMm: [240, 280, 360] }),
  pcCase('phanteks-g400a', 'Phanteks', 'Eclipse G400A', [70, 100], { formFactors: ATX_FAMILY, maxGpuLengthMm: 400, maxCoolerHeightMm: 170, psuFormFactors: ['ATX'], radiatorMm: [240, 280, 360] }),
  pcCase('corsair-4000d-airflow', 'Corsair', '4000D Airflow', [70, 100], { formFactors: ATX_FAMILY, maxGpuLengthMm: 360, maxCoolerHeightMm: 170, psuFormFactors: ['ATX'], radiatorMm: [240, 280, 360] }),
  pcCase('bequiet-pure-base-500dx', 'be quiet!', 'Pure Base 500DX', [66, 110], { formFactors: ATX_FAMILY, maxGpuLengthMm: 369, maxCoolerHeightMm: 190, psuFormFactors: ['ATX'], radiatorMm: [240, 280, 360] }),
  pcCase('lianli-a3-matx', 'Lian Li', 'A3-mATX', [72, 100], { formFactors: ['Micro-ATX', 'Mini-ITX'], maxGpuLengthMm: 355, maxCoolerHeightMm: 175, psuFormFactors: ['SFX', 'SFX-L'], radiatorMm: [240, 280] }),
  pcCase('coolermaster-nr200p', 'Cooler Master', 'MasterBox NR200P', [68, 110], { formFactors: ['Mini-ITX'], maxGpuLengthMm: 330, maxCoolerHeightMm: 155, psuFormFactors: ['SFX', 'SFX-L'], radiatorMm: [240, 280] }),
  pcCase('fractal-terra', 'Fractal Design', 'Terra', [74, 180], { formFactors: ['Mini-ITX'], maxGpuLengthMm: 322, maxCoolerHeightMm: 77, psuFormFactors: ['SFX', 'SFX-L'], radiatorMm: [] }),
];

const coolers: Gear[] = [
  cooler('arctic-liquid-freezer-iii-420', 'Arctic', 'Liquid Freezer III 420', [94, 130], { sockets: MODERN_SOCKETS, type: 'AiO', radiatorMm: 420, tdpRatingW: 400, ramClearanceMm: 60 }),
  cooler('noctua-nh-d15-g2', 'Noctua', 'NH-D15 G2', [92, 150], { sockets: MODERN_SOCKETS, type: 'Luft', heightMm: 168, tdpRatingW: 260, ramClearanceMm: 32 }),
  cooler('arctic-liquid-freezer-iii-360', 'Arctic', 'Liquid Freezer III 360', [88, 100], { sockets: MODERN_SOCKETS, type: 'AiO', radiatorMm: 360, tdpRatingW: 350, ramClearanceMm: 60 }),
  cooler('bequiet-dark-rock-pro-5', 'be quiet!', 'Dark Rock Pro 5', [86, 110], { sockets: MODERN_SOCKETS, type: 'Luft', heightMm: 163, tdpRatingW: 270, ramClearanceMm: 40 }),
  cooler('corsair-h150i-elite', 'Corsair', 'iCUE H150i ELITE CAPELLIX XT', [82, 180], { sockets: MODERN_SOCKETS, type: 'AiO', radiatorMm: 360, tdpRatingW: 300, ramClearanceMm: 60 }),
  cooler('thermalright-phantom-spirit-120', 'Thermalright', 'Phantom Spirit 120 SE', [80, 45], { sockets: MODERN_SOCKETS, type: 'Luft', heightMm: 154, tdpRatingW: 245, ramClearanceMm: 45 }),
  cooler('noctua-nh-u12a', 'Noctua', 'NH-U12A chromax.black', [78, 120], { sockets: MODERN_SOCKETS, type: 'Luft', heightMm: 158, tdpRatingW: 200, ramClearanceMm: 45 }),
  cooler('thermalright-peerless-assassin-120se', 'Thermalright', 'Peerless Assassin 120 SE', [74, 40], { sockets: MODERN_SOCKETS, type: 'Luft', heightMm: 155, tdpRatingW: 220, ramClearanceMm: 45 }),
  cooler('arctic-liquid-freezer-iii-240', 'Arctic', 'Liquid Freezer III 240', [72, 80], { sockets: MODERN_SOCKETS, type: 'AiO', radiatorMm: 240, tdpRatingW: 250, ramClearanceMm: 60 }),
  cooler('noctua-nh-l9x65', 'Noctua', 'NH-L9x65', [50, 65], { sockets: MODERN_SOCKETS, type: 'Luft', heightMm: 65, tdpRatingW: 95, ramClearanceMm: 40 }),
  cooler('noctua-nh-l12sx77', 'Noctua', 'NH-L12Sx77', [62, 90], { sockets: MODERN_SOCKETS, type: 'Luft', heightMm: 77, tdpRatingW: 140, ramClearanceMm: 48 }),
];

const drives: Gear[] = [
  ssd('samsung-9100-pro-2tb', 'Samsung', '9100 PRO 2 TB', [96, 280], { interface: 'M.2 NVMe', pcieGen: 5, capacityGb: 2000 }),
  ssd('crucial-t705-2tb', 'Crucial', 'T705 2 TB', [92, 250], { interface: 'M.2 NVMe', pcieGen: 5, capacityGb: 2000 }),
  ssd('crucial-t500-2tb', 'Crucial', 'T500 2 TB', [82, 150], { interface: 'M.2 NVMe', pcieGen: 4, capacityGb: 2000 }),
  ssd('samsung-990-pro-2tb', 'Samsung', '990 PRO 2 TB', [80, 150], { interface: 'M.2 NVMe', pcieGen: 4, capacityGb: 2000 }),
  ssd('wd-black-sn850x-2tb', 'Western Digital', 'WD_BLACK SN850X 2 TB', [78, 150], { interface: 'M.2 NVMe', pcieGen: 4, capacityGb: 2000 }),
  ssd('kingston-kc3000-1tb', 'Kingston', 'KC3000 1 TB', [74, 85], { interface: 'M.2 NVMe', pcieGen: 4, capacityGb: 1000 }),
  ssd('wd-black-sn850x-1tb', 'Western Digital', 'WD_BLACK SN850X 1 TB', [74, 90], { interface: 'M.2 NVMe', pcieGen: 4, capacityGb: 1000 }),
  ssd('lexar-nm790-2tb', 'Lexar', 'NM790 2 TB', [68, 110], { interface: 'M.2 NVMe', pcieGen: 4, capacityGb: 2000 }),
  ssd('wd-blue-sn580-1tb', 'Western Digital', 'WD Blue SN580 1 TB', [56, 60], { interface: 'M.2 NVMe', pcieGen: 4, capacityGb: 1000 }),
  ssd('crucial-p3-plus-1tb', 'Crucial', 'P3 Plus 1 TB', [48, 55], { interface: 'M.2 NVMe', pcieGen: 4, capacityGb: 1000 }),
  ssd('crucial-mx500-2tb', 'Crucial', 'MX500 2 TB', [42, 110], { interface: 'SATA 2,5"', capacityGb: 2000 }),
  ssd('samsung-870-evo-1tb', 'Samsung', '870 EVO 1 TB', [40, 75], { interface: 'SATA 2,5"', capacityGb: 1000 }),
];

const neuzugaenge: Gear[] = addedOn('2026-08-18', [
  board('msi-mag-b850-tomahawk-max', 'MSI', 'MAG B850 Tomahawk MAX WiFi', [80, 260, 2025], { socket: 'AM5', formFactor: 'ATX', memoryType: 'DDR5', memorySlots: 4, m2Slots: 4, sataPorts: 4, pcieGen: 5, chipset: 'B850' }),
  ram('gskill-trident-z5-ck-9600', 'G.Skill', 'Trident Z5 CK 48 GB CUDIMM DDR5-9600', [94, 400, 2025], { memoryType: 'DDR5', speedMts: 9600, capacityGb: 48, modules: 2, heightMm: 44 }),
  pcCase('fractal-north-xl', 'Fractal Design', 'North XL', [82, 200, 2024], { formFactors: ['E-ATX', ...ATX_FAMILY], maxGpuLengthMm: 413, maxCoolerHeightMm: 185, psuFormFactors: ['ATX'], radiatorMm: [240, 280, 360] }),
  ssd('crucial-t710-2tb', 'Crucial', 'T710 2 TB', [96, 300, 2025], { interface: 'M.2 NVMe', pcieGen: 5, capacityGb: 2000 }),
]);

export const pcCatalog: Gear[] = [
  ...cpus,
  ...boards,
  ...memory,
  ...gpus,
  ...psus,
  ...cases,
  ...coolers,
  ...drives,
  ...neuzugaenge,
];
