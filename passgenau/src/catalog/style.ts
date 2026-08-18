import { addedOn, category } from './define';
import type { Gear } from '../domain/types';

/**
 * Kleidung lässt sich nicht vollständig katalogisieren — dafür ist der Markt zu
 * groß und zu schnell. Abgebildet ist deshalb das Prinzip: Uhren und Bänder mit
 * ihren harten Maßen, dazu Kleidungs-Archetypen quer durch die Stilwelten. Wer
 * ein konkretes Teil besitzt, trägt es mit Stilniveau und Stilwelt selbst ein.
 */

const watch = category('style', 'watch');
const strap = category('style', 'watch-strap');
const top = category('style', 'clothing-top');
const bottom = category('style', 'clothing-bottom');
const outer = category('style', 'clothing-outer');
const shoes = category('style', 'shoes');
const belt = category('style', 'belt');

const SPRING = 'Federsteg';
const APPLE = 'Apple Watch 42/44/45/46 mm';
const APPLE_S = 'Apple Watch 38/40/41 mm';
const QF22 = 'Garmin QuickFit 22 mm';
const ALL_YEAR = 'Ganzjährig';

const watches: Gear[] = [
  watch('casio-f91w', 'Casio', 'F-91W', [20, 15], { strapSystem: 'integriert', lugWidthMm: 0, caseDiameterMm: 38.2, caseColor: 'Schwarz', formality: 1, styleWorld: 'Vintage', waterResistance: 'spritzwassergeschützt' }),
  watch('casio-gshock-dw5600', 'Casio', 'G-Shock DW-5600E', [35, 70], { strapSystem: 'integriert', lugWidthMm: 0, caseDiameterMm: 42.8, caseColor: 'Schwarz', formality: 1, styleWorld: 'Streetwear', waterResistance: '200 m' }),
  watch('swatch-moonswatch', 'Swatch', 'Bioceramic MoonSwatch', [40, 270], { strapSystem: SPRING, lugWidthMm: 20, caseDiameterMm: 42, caseColor: 'Silber', formality: 2, styleWorld: 'Streetwear', waterResistance: '30 m' }),
  watch('seiko-5-sports-srpd', 'Seiko', '5 Sports SRPD', [45, 250], { strapSystem: SPRING, lugWidthMm: 22, caseDiameterMm: 42.5, caseColor: 'Silber', formality: 2, styleWorld: 'Sport', waterResistance: '100 m' }),
  watch('seiko-prospex-turtle', 'Seiko', 'Prospex Turtle SRPE93', [58, 450], { strapSystem: SPRING, lugWidthMm: 22, caseDiameterMm: 45, caseColor: 'Silber', formality: 2, styleWorld: 'Sport', waterResistance: '200 m' }),
  watch('citizen-promaster-diver', 'Citizen', 'Promaster Diver BN0150', [56, 300], { strapSystem: SPRING, lugWidthMm: 20, caseDiameterMm: 44, caseColor: 'Silber', formality: 2, styleWorld: 'Sport', waterResistance: '200 m' }),
  watch('seiko-skx007', 'Seiko', 'SKX007', [50, 350, 1996, 'gebraucht'], { strapSystem: SPRING, lugWidthMm: 22, caseDiameterMm: 42.5, caseColor: 'Silber', formality: 2, styleWorld: 'Vintage', waterResistance: '200 m' }),
  watch('hamilton-khaki-field-mechanical', 'Hamilton', 'Khaki Field Mechanical 38', [65, 550], { strapSystem: SPRING, lugWidthMm: 20, caseDiameterMm: 38, caseColor: 'Silber', formality: 3, styleWorld: 'Workwear', waterResistance: '50 m' }),
  watch('certina-ds-ph200m', 'Certina', 'DS PH200M', [62, 700], { strapSystem: SPRING, lugWidthMm: 20, caseDiameterMm: 42.8, caseColor: 'Silber', formality: 3, styleWorld: 'Vintage', waterResistance: '200 m' }),
  watch('citizen-tsuyosa', 'Citizen', 'Tsuyosa NJ0150', [52, 300], { strapSystem: 'integriert', lugWidthMm: 0, caseDiameterMm: 40, caseColor: 'Silber', formality: 3, styleWorld: 'Minimal', waterResistance: '50 m' }),
  watch('orient-bambino-v4', 'Orient', 'Bambino Version 4', [48, 220], { strapSystem: SPRING, lugWidthMm: 21, caseDiameterMm: 40.5, caseColor: 'Silber', formality: 4, styleWorld: 'Vintage', waterResistance: '30 m' }),
  watch('seiko-presage-cocktail', 'Seiko', 'Presage Cocktail Time', [60, 400], { strapSystem: SPRING, lugWidthMm: 20, caseDiameterMm: 40.5, caseColor: 'Silber', formality: 4, styleWorld: 'Smart Casual', waterResistance: '50 m' }),
  watch('junghans-max-bill', 'Junghans', 'max bill Handaufzug', [72, 900], { strapSystem: SPRING, lugWidthMm: 20, caseDiameterMm: 34, caseColor: 'Silber', formality: 4, styleWorld: 'Minimal', waterResistance: '30 m' }),
  watch('tissot-prx-40', 'Tissot', 'PRX 40 mm', [62, 380], { strapSystem: 'integriert', lugWidthMm: 0, caseDiameterMm: 40, caseColor: 'Silber', formality: 4, styleWorld: 'Minimal', waterResistance: '100 m' }),
  watch('nomos-tangente-35', 'NOMOS Glashütte', 'Tangente 35', [88, 1800], { strapSystem: SPRING, lugWidthMm: 18, caseDiameterMm: 35, caseColor: 'Silber', formality: 5, styleWorld: 'Minimal', waterResistance: '30 m' }),
  watch('tudor-black-bay-58', 'Tudor', 'Black Bay 58', [90, 3700], { strapSystem: SPRING, lugWidthMm: 20, caseDiameterMm: 39, caseColor: 'Silber', formality: 4, styleWorld: 'Smart Casual', waterResistance: '200 m' }),
  watch('apple-watch-series-10-46', 'Apple', 'Watch Series 10 (46 mm)', [70, 450], { strapSystem: APPLE, lugWidthMm: 0, caseDiameterMm: 46, caseColor: 'Schwarz', formality: 2, styleWorld: 'Minimal', waterResistance: '50 m' }),
  watch('apple-watch-se-40', 'Apple', 'Watch SE (40 mm)', [52, 250], { strapSystem: APPLE_S, lugWidthMm: 0, caseDiameterMm: 40, caseColor: 'Silber', formality: 2, styleWorld: 'Minimal', waterResistance: '50 m' }),
  watch('apple-watch-ultra-2', 'Apple', 'Watch Ultra 2 (49 mm)', [82, 800], { strapSystem: APPLE, lugWidthMm: 0, caseDiameterMm: 49, caseColor: 'Silber', formality: 1, styleWorld: 'Outdoor', waterResistance: '100 m' }),
  watch('garmin-fenix-8-47', 'Garmin', 'fēnix 8 (47 mm)', [86, 1000], { strapSystem: QF22, lugWidthMm: 0, caseDiameterMm: 47, caseColor: 'Schwarz', formality: 1, styleWorld: 'Outdoor', waterResistance: '100 m' }),
  watch('garmin-instinct-3-45', 'Garmin', 'Instinct 3 (45 mm)', [64, 400], { strapSystem: SPRING, lugWidthMm: 22, caseDiameterMm: 45, caseColor: 'Schwarz', formality: 1, styleWorld: 'Outdoor', waterResistance: '100 m' }),
  watch('samsung-galaxy-watch7-44', 'Samsung', 'Galaxy Watch7 (44 mm)', [62, 320], { strapSystem: SPRING, lugWidthMm: 20, caseDiameterMm: 44, caseColor: 'Silber', formality: 2, styleWorld: 'Minimal', waterResistance: '50 m' }),
];

const straps: Gear[] = [
  strap('hirsch-duke-18', 'Hirsch', 'Duke Leder 18 mm', [58, 45], { strapSystem: SPRING, lugWidthMm: 18, material: 'Leder', leatherColor: 'Braun', quickRelease: false, formality: 5, styleWorld: 'Business' }),
  strap('barton-leather-qr-20', 'Barton', 'Leder-Schnellwechselband 20 mm', [50, 30], { strapSystem: SPRING, lugWidthMm: 20, material: 'Leder', leatherColor: 'Braun', quickRelease: true, formality: 4, styleWorld: 'Smart Casual' }),
  strap('barton-leather-qr-22', 'Barton', 'Leder-Schnellwechselband 22 mm', [50, 30], { strapSystem: SPRING, lugWidthMm: 22, material: 'Leder', leatherColor: 'Schwarz', quickRelease: true, formality: 4, styleWorld: 'Business' }),
  strap('leder-21-vintage', 'Fluco', 'Vintage-Leder 21 mm', [46, 35], { strapSystem: SPRING, lugWidthMm: 21, material: 'Leder', leatherColor: 'Hellbraun', quickRelease: false, formality: 4, styleWorld: 'Vintage' }),
  strap('strapcode-jubilee-20', 'Strapcode', 'Jubilee-Stahlband 20 mm', [64, 80], { strapSystem: SPRING, lugWidthMm: 20, material: 'Metall', leatherColor: 'Sonstige', quickRelease: true, formality: 3, styleWorld: 'Smart Casual' }),
  strap('uncle-seiko-oyster-22', 'Uncle Seiko', 'Oyster-Stahlband 22 mm', [60, 90], { strapSystem: SPRING, lugWidthMm: 22, material: 'Metall', leatherColor: 'Sonstige', quickRelease: false, formality: 3, styleWorld: 'Smart Casual' }),
  strap('milanese-qr-20', 'Vollmer', 'Milanaise-Band 20 mm', [48, 35], { strapSystem: SPRING, lugWidthMm: 20, material: 'Milanaise', leatherColor: 'Sonstige', quickRelease: true, formality: 3, styleWorld: 'Minimal' }),
  strap('milanese-qr-22', 'Vollmer', 'Milanaise-Band 22 mm', [48, 35], { strapSystem: SPRING, lugWidthMm: 22, material: 'Milanaise', leatherColor: 'Sonstige', quickRelease: true, formality: 3, styleWorld: 'Minimal' }),
  strap('erika-mn-nato-20', "Erika's Originals", 'MN Strap 20 mm', [55, 80], { strapSystem: SPRING, lugWidthMm: 20, material: 'NATO', leatherColor: 'Sonstige', quickRelease: false, formality: 2, styleWorld: 'Vintage' }),
  strap('crown-buckle-chevron-22', 'Crown & Buckle', 'Chevron NATO 22 mm', [52, 40], { strapSystem: SPRING, lugWidthMm: 22, material: 'NATO', leatherColor: 'Sonstige', quickRelease: false, formality: 2, styleWorld: 'Vintage' }),
  strap('perlon-18', 'Eulit', 'Perlon-Band 18 mm', [40, 20], { strapSystem: SPRING, lugWidthMm: 18, material: 'Textil', leatherColor: 'Sonstige', quickRelease: false, formality: 2, styleWorld: 'Vintage' }),
  strap('bonetto-cinturini-20', 'Bonetto Cinturini', 'Kautschukband 20 mm', [54, 45], { strapSystem: SPRING, lugWidthMm: 20, material: 'Kautschuk', leatherColor: 'Schwarz', quickRelease: false, formality: 2, styleWorld: 'Sport' }),
  strap('hirsch-rubber-22', 'Hirsch', 'Kautschukband 22 mm', [50, 60], { strapSystem: SPRING, lugWidthMm: 22, material: 'Kautschuk', leatherColor: 'Schwarz', quickRelease: false, formality: 2, styleWorld: 'Sport' }),
  strap('apple-sport-loop-46', 'Apple', 'Sport Loop (46 mm)', [45, 50], { strapSystem: APPLE, lugWidthMm: 0, material: 'Textil', leatherColor: 'Sonstige', quickRelease: true, formality: 2, styleWorld: 'Sport' }),
  strap('apple-milanese-46', 'Apple', 'Milanaise-Armband (46 mm)', [60, 100], { strapSystem: APPLE, lugWidthMm: 0, material: 'Milanaise', leatherColor: 'Sonstige', quickRelease: true, formality: 3, styleWorld: 'Minimal' }),
  strap('apple-solo-loop-46', 'Apple', 'Solo Loop (46 mm)', [45, 50], { strapSystem: APPLE, lugWidthMm: 0, material: 'Kautschuk', leatherColor: 'Sonstige', quickRelease: true, formality: 2, styleWorld: 'Sport' }),
  strap('apple-sport-band-41', 'Apple', 'Sportarmband (41 mm)', [45, 50], { strapSystem: APPLE_S, lugWidthMm: 0, material: 'Kautschuk', leatherColor: 'Sonstige', quickRelease: true, formality: 2, styleWorld: 'Sport' }),
  strap('garmin-quickfit-22-silikon', 'Garmin', 'QuickFit 22 Silikon', [50, 50], { strapSystem: QF22, lugWidthMm: 0, material: 'Kautschuk', leatherColor: 'Schwarz', quickRelease: true, formality: 1, styleWorld: 'Outdoor' }),
  strap('garmin-quickfit-22-leder', 'Garmin', 'QuickFit 22 Leder', [56, 90], { strapSystem: QF22, lugWidthMm: 0, material: 'Leder', leatherColor: 'Braun', quickRelease: true, formality: 3, styleWorld: 'Smart Casual' }),
];

const tops: Gear[] = [
  top('poplin-dress-shirt-white', 'Archetyp', 'Popeline-Hemd, weiß', [60, 90], { formality: 5, styleWorld: 'Business', color: 'Weiß', season: ALL_YEAR, sizeSystem: 'EU', size: '40' }),
  top('oxford-shirt-white', 'Archetyp', 'Oxfordhemd, weiß', [55, 60], { formality: 3, styleWorld: 'Smart Casual', color: 'Weiß', season: ALL_YEAR, sizeSystem: 'EU', size: 'M / 40' }),
  top('lambswool-crewneck-navy', 'Archetyp', 'Lambswool-Pullover, navy', [56, 110], { formality: 3, styleWorld: 'Smart Casual', color: 'Navy', season: 'Winter', sizeSystem: 'EU', size: 'M' }),
  top('merino-rollneck-black', 'Archetyp', 'Merino-Rollkragen, schwarz', [58, 130], { formality: 3, styleWorld: 'Minimal', color: 'Schwarz', season: 'Winter', sizeSystem: 'EU', size: 'M' }),
  top('polo-pique-navy', 'Archetyp', 'Piqué-Polo, navy', [50, 70], { formality: 2, styleWorld: 'Smart Casual', color: 'Navy', season: 'Sommer', sizeSystem: 'EU', size: 'M' }),
  top('linen-shirt-blue', 'Archetyp', 'Leinenhemd, hellblau', [50, 70], { formality: 2, styleWorld: 'Smart Casual', color: 'Hellblau', season: 'Sommer', sizeSystem: 'EU', size: 'M / 40' }),
  top('chambray-shirt', 'Archetyp', 'Chambray-Hemd', [48, 80], { formality: 2, styleWorld: 'Workwear', color: 'Indigo', season: ALL_YEAR, sizeSystem: 'EU', size: 'M' }),
  top('flannel-shirt-check', 'Archetyp', 'Flanellhemd, kariert', [46, 70], { formality: 2, styleWorld: 'Workwear', color: 'Rot/Schwarz', season: 'Winter', sizeSystem: 'EU', size: 'M' }),
  top('merino-tshirt-grey', 'Archetyp', 'Merino-T-Shirt, grau', [50, 70], { formality: 1, styleWorld: 'Minimal', color: 'Grau', season: ALL_YEAR, sizeSystem: 'EU', size: 'M' }),
  top('heavyweight-tee-black', 'Archetyp', 'Heavyweight-T-Shirt, schwarz', [44, 45], { formality: 1, styleWorld: 'Streetwear', color: 'Schwarz', season: ALL_YEAR, sizeSystem: 'EU', size: 'L' }),
  top('oversized-hoodie-grey', 'Archetyp', 'Oversized-Hoodie, grau', [42, 90], { formality: 1, styleWorld: 'Streetwear', color: 'Grau', season: 'Winter', sizeSystem: 'EU', size: 'L' }),
  top('technical-baselayer', 'Archetyp', 'Funktions-Baselayer', [40, 55], { formality: 1, styleWorld: 'Sport', color: 'Schwarz', season: ALL_YEAR, sizeSystem: 'EU', size: 'M' }),
];

const bottoms: Gear[] = [
  bottom('wool-trousers-grey', 'Archetyp', 'Anzughose Wolle, grau', [65, 150], { formality: 5, styleWorld: 'Business', color: 'Grau', season: 'Winter', sizeSystem: 'EU', size: '50' }),
  bottom('chino-navy', 'Archetyp', 'Chino, navy', [52, 75], { formality: 3, styleWorld: 'Smart Casual', color: 'Navy', season: ALL_YEAR, sizeSystem: 'EU', size: 'W32 L32' }),
  bottom('chino-beige', 'Archetyp', 'Chino, beige', [50, 70], { formality: 3, styleWorld: 'Smart Casual', color: 'Beige', season: ALL_YEAR, sizeSystem: 'EU', size: 'W32 L32' }),
  bottom('corduroy-trousers-brown', 'Archetyp', 'Cordhose, braun', [48, 90], { formality: 3, styleWorld: 'Vintage', color: 'Braun', season: 'Winter', sizeSystem: 'EU', size: 'W32 L32' }),
  bottom('linen-trousers-beige', 'Archetyp', 'Leinenhose, beige', [48, 80], { formality: 2, styleWorld: 'Smart Casual', color: 'Beige', season: 'Sommer', sizeSystem: 'EU', size: 'W32 L32' }),
  bottom('jeans-dark-slim', 'Archetyp', 'Jeans, dunkelblau', [50, 90], { formality: 2, styleWorld: 'Smart Casual', color: 'Dunkelblau', season: ALL_YEAR, sizeSystem: 'EU', size: 'W32 L32' }),
  bottom('raw-selvedge-denim', 'Archetyp', 'Raw-Selvedge-Jeans', [56, 160], { formality: 2, styleWorld: 'Workwear', color: 'Indigo', season: ALL_YEAR, sizeSystem: 'EU', size: 'W32 L32' }),
  bottom('techwear-pants-black', 'Archetyp', 'Techwear-Hose, schwarz', [50, 140], { formality: 2, styleWorld: 'Techwear', color: 'Schwarz', season: 'Übergang', sizeSystem: 'EU', size: 'M' }),
  bottom('cargo-pants-olive', 'Archetyp', 'Cargohose, oliv', [42, 70], { formality: 1, styleWorld: 'Streetwear', color: 'Oliv', season: ALL_YEAR, sizeSystem: 'EU', size: 'M' }),
  bottom('trekking-pants', 'Archetyp', 'Trekkinghose', [46, 110], { formality: 1, styleWorld: 'Outdoor', color: 'Grau', season: 'Übergang', sizeSystem: 'EU', size: 'M' }),
  bottom('jogger-black', 'Archetyp', 'Jogger, schwarz', [38, 60], { formality: 1, styleWorld: 'Sport', color: 'Schwarz', season: ALL_YEAR, sizeSystem: 'EU', size: 'M' }),
  bottom('cotton-shorts-navy', 'Archetyp', 'Baumwollshorts, navy', [40, 45], { formality: 1, styleWorld: 'Smart Casual', color: 'Navy', season: 'Sommer', sizeSystem: 'EU', size: 'M' }),
];

const outerwear: Gear[] = [
  outer('suit-jacket-navy', 'Archetyp', 'Anzugsakko, navy', [78, 350], { formality: 5, styleWorld: 'Business', color: 'Navy', season: ALL_YEAR, sizeSystem: 'EU', size: '50' }),
  outer('wool-overcoat-charcoal', 'Archetyp', 'Wollmantel, anthrazit', [76, 320], { formality: 4, styleWorld: 'Business', color: 'Anthrazit', season: 'Winter', sizeSystem: 'EU', size: '50' }),
  outer('trench-coat-beige', 'Archetyp', 'Trenchcoat, beige', [72, 280], { formality: 4, styleWorld: 'Business', color: 'Beige', season: 'Übergang', sizeSystem: 'EU', size: '50' }),
  outer('navy-wool-blazer', 'Archetyp', 'Wollsakko, navy', [70, 250], { formality: 4, styleWorld: 'Smart Casual', color: 'Navy', season: ALL_YEAR, sizeSystem: 'EU', size: '50' }),
  outer('harrington-jacket-beige', 'Archetyp', 'Harrington-Jacke, beige', [55, 130], { formality: 2, styleWorld: 'Smart Casual', color: 'Beige', season: 'Übergang', sizeSystem: 'EU', size: 'M' }),
  outer('chore-jacket-navy', 'Archetyp', 'Chore Jacket, navy', [54, 140], { formality: 2, styleWorld: 'Workwear', color: 'Navy', season: 'Übergang', sizeSystem: 'EU', size: 'M' }),
  outer('denim-jacket-indigo', 'Archetyp', 'Denim-Jacke, indigo', [50, 120], { formality: 2, styleWorld: 'Vintage', color: 'Indigo', season: 'Übergang', sizeSystem: 'EU', size: 'M' }),
  outer('bomber-jacket-black', 'Archetyp', 'Bomberjacke, schwarz', [48, 130], { formality: 2, styleWorld: 'Streetwear', color: 'Schwarz', season: 'Übergang', sizeSystem: 'EU', size: 'M' }),
  outer('techwear-shell-black', 'Archetyp', 'Techwear-Shell, schwarz', [58, 260], { formality: 2, styleWorld: 'Techwear', color: 'Schwarz', season: 'Übergang', sizeSystem: 'EU', size: 'M' }),
  outer('hardshell-jacket', 'Archetyp', 'Hardshell-Jacke', [60, 250], { formality: 1, styleWorld: 'Outdoor', color: 'Blau', season: 'Übergang', sizeSystem: 'EU', size: 'M' }),
  outer('down-jacket-black', 'Archetyp', 'Daunenjacke, schwarz', [55, 200], { formality: 1, styleWorld: 'Outdoor', color: 'Schwarz', season: 'Winter', sizeSystem: 'EU', size: 'M' }),
  outer('fleece-jacket-grey', 'Archetyp', 'Fleecejacke, grau', [44, 90], { formality: 1, styleWorld: 'Outdoor', color: 'Grau', season: 'Winter', sizeSystem: 'EU', size: 'M' }),
];

const footwear: Gear[] = [
  shoes('oxford-black-leather', 'Archetyp', 'Oxford, schwarz', [70, 200], { formality: 5, styleWorld: 'Business', leatherColor: 'Schwarz', season: ALL_YEAR, sizeEu: 43 }),
  shoes('derby-brown-leather', 'Archetyp', 'Derby, braun', [68, 180], { formality: 4, styleWorld: 'Business', leatherColor: 'Braun', season: ALL_YEAR, sizeEu: 43 }),
  shoes('loafer-brown-leather', 'Archetyp', 'Loafer, braun', [64, 170], { formality: 4, styleWorld: 'Smart Casual', leatherColor: 'Braun', season: 'Sommer', sizeEu: 43 }),
  shoes('chelsea-boot-brown', 'Archetyp', 'Chelsea Boot, braun', [65, 190], { formality: 4, styleWorld: 'Smart Casual', leatherColor: 'Braun', season: 'Winter', sizeEu: 43 }),
  shoes('chukka-suede-sand', 'Archetyp', 'Chukka Boot, Wildleder', [58, 150], { formality: 3, styleWorld: 'Smart Casual', leatherColor: 'Hellbraun', season: 'Übergang', sizeEu: 43 }),
  shoes('leather-sneaker-white', 'Archetyp', 'Ledersneaker, weiß', [55, 120], { formality: 2, styleWorld: 'Minimal', leatherColor: 'Weiß', season: ALL_YEAR, sizeEu: 43 }),
  shoes('retro-runner-grey', 'Archetyp', 'Retro-Runner, grau', [48, 110], { formality: 2, styleWorld: 'Vintage', leatherColor: 'Grau', season: ALL_YEAR, sizeEu: 43 }),
  shoes('work-boot-brown', 'Archetyp', 'Workboot, braun', [58, 220], { formality: 2, styleWorld: 'Workwear', leatherColor: 'Braun', season: 'Winter', sizeEu: 43 }),
  shoes('chunky-sneaker-white', 'Archetyp', 'Chunky Sneaker, weiß', [46, 130], { formality: 1, styleWorld: 'Streetwear', leatherColor: 'Weiß', season: ALL_YEAR, sizeEu: 43 }),
  shoes('techwear-sneaker-black', 'Archetyp', 'Techwear-Sneaker, schwarz', [50, 160], { formality: 1, styleWorld: 'Techwear', leatherColor: 'Schwarz', season: ALL_YEAR, sizeEu: 43 }),
  shoes('running-sneaker-grey', 'Archetyp', 'Laufschuh, grau', [45, 130], { formality: 1, styleWorld: 'Sport', leatherColor: 'Grau', season: ALL_YEAR, sizeEu: 43 }),
  shoes('trail-shoe', 'Archetyp', 'Trailschuh', [48, 140], { formality: 1, styleWorld: 'Outdoor', leatherColor: 'Grau', season: 'Übergang', sizeEu: 43 }),
  shoes('hiking-boot', 'Archetyp', 'Wanderstiefel', [56, 200], { formality: 1, styleWorld: 'Outdoor', leatherColor: 'Braun', season: 'Winter', sizeEu: 43 }),
];

const belts: Gear[] = [
  belt('belt-black-leather-30', 'Archetyp', 'Ledergürtel, schwarz (30 mm)', [55, 55], { formality: 4, styleWorld: 'Business', leatherColor: 'Schwarz', widthMm: 30 }),
  belt('belt-brown-leather-30', 'Archetyp', 'Ledergürtel, braun (30 mm)', [55, 55], { formality: 4, styleWorld: 'Business', leatherColor: 'Braun', widthMm: 30 }),
  belt('belt-brown-leather-35', 'Archetyp', 'Ledergürtel, braun (35 mm)', [50, 45], { formality: 3, styleWorld: 'Smart Casual', leatherColor: 'Braun', widthMm: 35 }),
  belt('belt-suede-taupe-35', 'Archetyp', 'Wildledergürtel, taupe (35 mm)', [48, 60], { formality: 3, styleWorld: 'Smart Casual', leatherColor: 'Hellbraun', widthMm: 35 }),
  belt('belt-canvas-navy-40', 'Archetyp', 'Stoffgürtel, navy (40 mm)', [35, 25], { formality: 1, styleWorld: 'Streetwear', leatherColor: 'Sonstige', widthMm: 40 }),
  belt('belt-cobra-nylon-38', 'Archetyp', 'Cobra-Gürtel, Nylon (38 mm)', [40, 45], { formality: 1, styleWorld: 'Techwear', leatherColor: 'Sonstige', widthMm: 38 }),
];

const neuzugaenge: Gear[] = addedOn('2026-08-18', [
  watch('seiko-5-sports-gmt-ssk001', 'Seiko', '5 Sports GMT SSK001', [58, 450, 2022], { strapSystem: SPRING, lugWidthMm: 22, caseDiameterMm: 42.5, caseColor: 'Silber', formality: 2, styleWorld: 'Sport', waterResistance: '100 m' }),
  watch('garmin-instinct-3-50', 'Garmin', 'Instinct 3 (50 mm)', [68, 450, 2025], { strapSystem: SPRING, lugWidthMm: 26, caseDiameterMm: 50, caseColor: 'Schwarz', formality: 1, styleWorld: 'Outdoor', waterResistance: '100 m' }),
  strap('barton-silicone-qr-26', 'Barton', 'Silikon-Schnellwechselband 26 mm', [50, 30], { strapSystem: SPRING, lugWidthMm: 26, material: 'Kautschuk', leatherColor: 'Schwarz', quickRelease: true, formality: 1, styleWorld: 'Outdoor' }),
  top('wool-overshirt-charcoal', 'Archetyp', 'Woll-Overshirt, anthrazit', [58, 160], { formality: 3, styleWorld: 'Workwear', color: 'Anthrazit', season: 'Übergang', sizeSystem: 'EU', size: 'M' }),
]);

export const styleCatalog: Gear[] = [
  ...watches,
  ...straps,
  ...tops,
  ...bottoms,
  ...outerwear,
  ...footwear,
  ...belts,
  ...neuzugaenge,
];
