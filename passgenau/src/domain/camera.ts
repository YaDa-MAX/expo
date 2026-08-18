import { bool, de, num, str, strList } from './attributes';
import type { DomainDef, Gear, Rule, RuleContext } from './types';

const MOUNTS = [
  'Sony E',
  'Sony A',
  'Canon RF',
  'Canon EF',
  'Canon EF-M',
  'Nikon Z',
  'Nikon F',
  'Fujifilm X',
  'Fujifilm G',
  'MFT',
  'Leica L',
  'Leica M',
  'Pentax K',
];

const SENSORS = ['Mittelformat', 'Vollformat', 'APS-C', 'MFT'];
const CARD_TYPES = [
  'SD UHS-I',
  'SD UHS-II',
  'microSD UHS-I',
  'CFexpress Type A',
  'CFexpress Type B',
  'CFast 2.0',
];
const SHOES = ['ISO-518', 'Sony Multi-Interface', 'Sony Auto-Lock (Minolta)'];
const TTL_SYSTEMS = [
  'Sony',
  'Canon E-TTL II',
  'Nikon i-TTL',
  'Fujifilm TTL',
  'Panasonic TTL',
  'OM System TTL',
  'Pentax P-TTL',
];

/** Sensor sizes from small to large; the index is all the rules need. */
const SENSOR_RANK: Record<string, number> = { MFT: 0, 'APS-C': 1, Vollformat: 2, Mittelformat: 3 };
const DEFAULT_CROP: Record<string, number> = {
  Mittelformat: 0.79,
  Vollformat: 1,
  'APS-C': 1.5,
  MFT: 2,
};

function findAdapter(context: RuleContext, lensMount: string, bodyMount: string): Gear | undefined {
  return context.inventory.find(
    (gear) =>
      gear.category === 'lens-adapter' &&
      str(gear, 'mountFrom') === lensMount &&
      str(gear, 'mountTo') === bodyMount,
  );
}

const mountRule: Rule = {
  id: 'camera.mount',
  domain: 'camera',
  aspect: 'Bajonett',
  kind: 'fit',
  between: ['camera-body', 'lens'],
  check(body, lens, context) {
    const bodyMount = str(body, 'mount');
    const lensMount = str(lens, 'mount');
    if (!bodyMount || !lensMount) return null;

    if (bodyMount === lensMount) {
      return {
        verdict: 'compatible',
        message: `Bajonett ${bodyMount} — das Objektiv sitzt direkt am Body.`,
      };
    }

    const adapter = findAdapter(context, lensMount, bodyMount);
    if (adapter) {
      return {
        verdict: 'partial',
        message: `${lensMount} an ${bodyMount} geht nur über den Adapter „${adapter.name}“, den du besitzt.`,
        hint: bool(adapter, 'autofocus')
          ? 'Autofokus bleibt erhalten, das Auflagemaß wächst um die Adapterlänge.'
          : 'Der Adapter überträgt keine Kontakte: Fokus und Blende musst du manuell einstellen.',
      };
    }

    return {
      verdict: 'incompatible',
      message: `Das Objektiv hat ${lensMount}, die Kamera ${bodyMount} — es lässt sich nicht ansetzen.`,
      hint: `Du brauchst einen Adapter von ${lensMount} auf ${bodyMount}; trage ihn als Bajonett-Adapter ein, dann rechnet die App ihn mit ein.`,
    };
  },
};

const imageCircleRule: Rule = {
  id: 'camera.image-circle',
  domain: 'camera',
  aspect: 'Bildkreis',
  kind: 'fit',
  between: ['camera-body', 'lens'],
  check(body, lens, context) {
    const bodyMount = str(body, 'mount');
    const lensMount = str(lens, 'mount');
    if (!bodyMount || !lensMount) return null;
    // Coverage only matters once the lens can be mounted at all.
    if (bodyMount !== lensMount && !findAdapter(context, lensMount, bodyMount)) return null;

    const sensor = str(body, 'sensor');
    const circle = str(lens, 'imageCircle');
    if (!sensor || !circle) return null;

    const sensorRank = SENSOR_RANK[sensor];
    const circleRank = SENSOR_RANK[circle];
    if (sensorRank === undefined || circleRank === undefined) return null;

    if (circleRank < sensorRank) {
      return {
        verdict: 'partial',
        message: `Der Bildkreis reicht nur für ${circle}, der Sensor ist aber ${sensor} groß.`,
        hint: 'Die Kamera schaltet in den Crop-Modus oder das Bild vignettiert stark — nutzbar, aber mit weniger Auflösung.',
      };
    }

    if (circleRank > sensorRank) {
      const crop = num(body, 'cropFactor') ?? DEFAULT_CROP[sensor] ?? 1;
      return {
        verdict: 'compatible',
        message: `Der Bildkreis (${circle}) deckt den ${sensor}-Sensor vollständig ab.`,
        hint: `Der Sensor nutzt nur den mittleren Ausschnitt: Crop-Faktor ca. ${de(crop)}×.`,
      };
    }

    return { verdict: 'compatible', message: `Bildkreis und Sensor passen beide auf ${sensor}.` };
  },
};

const adapterBodyRule: Rule = {
  id: 'camera.adapter-body',
  domain: 'camera',
  aspect: 'Adapter (Kameraseite)',
  kind: 'fit',
  between: ['lens-adapter', 'camera-body'],
  check(adapter, body) {
    const mountTo = str(adapter, 'mountTo');
    const bodyMount = str(body, 'mount');
    if (!mountTo || !bodyMount) return null;
    return mountTo === bodyMount
      ? { verdict: 'compatible', message: `Der Adapter sitzt auf ${bodyMount}.` }
      : {
          verdict: 'incompatible',
          message: `Der Adapter ist für ${mountTo} gebaut, die Kamera hat ${bodyMount}.`,
          hint: `Für diese Kamera brauchst du einen Adapter mit ${bodyMount} auf der Kameraseite.`,
        };
  },
};

const adapterLensRule: Rule = {
  id: 'camera.adapter-lens',
  domain: 'camera',
  aspect: 'Adapter (Objektivseite)',
  kind: 'fit',
  between: ['lens-adapter', 'lens'],
  check(adapter, lens) {
    const mountFrom = str(adapter, 'mountFrom');
    const lensMount = str(lens, 'mount');
    if (!mountFrom || !lensMount) return null;
    if (mountFrom !== lensMount) {
      return {
        verdict: 'incompatible',
        message: `Der Adapter nimmt ${mountFrom} auf, das Objektiv hat ${lensMount}.`,
      };
    }
    return bool(adapter, 'autofocus')
      ? {
          verdict: 'compatible',
          message: `${lensMount}-Objektive laufen an diesem Adapter mit Autofokus.`,
        }
      : {
          verdict: 'compatible',
          message: `${lensMount}-Objektive passen mechanisch auf den Adapter.`,
          hint: 'Ohne elektrische Kontakte: Fokus und Blende bleiben manuell.',
        };
  },
};

const filterThreadRule: Rule = {
  id: 'camera.filter-thread',
  domain: 'camera',
  aspect: 'Filtergewinde',
  kind: 'fit',
  between: ['lens', 'filter'],
  check(lens, filter, context) {
    const lensThread = num(lens, 'filterThreadMm');
    const filterThread = num(filter, 'threadMm');
    if (lensThread === undefined || filterThread === undefined) return null;

    if (lensThread === filterThread) {
      return { verdict: 'compatible', message: `Filtergewinde ${lensThread} mm — passt direkt.` };
    }

    if (filterThread > lensThread) {
      const ring = context.inventory.find(
        (gear) =>
          gear.category === 'step-up-ring' &&
          num(gear, 'fromMm') === lensThread &&
          num(gear, 'toMm') === filterThread,
      );
      if (ring) {
        return {
          verdict: 'compatible',
          message: `Über deinen Step-up-Ring „${ring.name}“ passt der ${filterThread}-mm-Filter auf das ${lensThread}-mm-Gewinde.`,
        };
      }
      return {
        verdict: 'partial',
        message: `Der Filter hat ${filterThread} mm, das Objektiv nur ${lensThread} mm Gewinde.`,
        hint: `Mit einem Step-up-Ring ${lensThread}→${filterThread} mm passt er — die Gegenlichtblende dann meist nicht mehr.`,
      };
    }

    return {
      verdict: 'incompatible',
      message: `Der Filter ist mit ${filterThread} mm kleiner als das ${lensThread}-mm-Gewinde des Objektivs.`,
      hint: `Nimm einen Filter mit ${lensThread} mm. Step-down-Ringe gibt es zwar, sie führen aber zu dunklen Bildecken.`,
    };
  },
};

const stepUpLensRule: Rule = {
  id: 'camera.step-up-lens',
  domain: 'camera',
  aspect: 'Step-up-Ring',
  kind: 'fit',
  between: ['lens', 'step-up-ring'],
  check(lens, ring) {
    const lensThread = num(lens, 'filterThreadMm');
    const from = num(ring, 'fromMm');
    if (lensThread === undefined || from === undefined) return null;
    return lensThread === from
      ? {
          verdict: 'compatible',
          message: `Der Ring schraubt sich in das ${lensThread}-mm-Gewinde.`,
        }
      : {
          verdict: 'incompatible',
          message: `Der Ring erwartet ${from} mm, das Objektiv hat ${lensThread} mm.`,
          hint: `Passend wäre ein Ring, der bei ${lensThread} mm beginnt.`,
        };
  },
};

const stepUpFilterRule: Rule = {
  id: 'camera.step-up-filter',
  domain: 'camera',
  aspect: 'Step-up-Ring',
  kind: 'fit',
  between: ['step-up-ring', 'filter'],
  check(ring, filter) {
    const to = num(ring, 'toMm');
    const thread = num(filter, 'threadMm');
    if (to === undefined || thread === undefined) return null;
    return to === thread
      ? { verdict: 'compatible', message: `Der Filter (${thread} mm) passt auf die Ringoberseite.` }
      : {
          verdict: 'incompatible',
          message: `Die Ringoberseite hat ${to} mm, der Filter ${thread} mm.`,
        };
  },
};

const cardSlotRule: Rule = {
  id: 'camera.card-slot',
  domain: 'camera',
  aspect: 'Speicherkarte',
  kind: 'fit',
  between: ['camera-body', 'memory-card'],
  check(body, card) {
    const slots = strList(body, 'cardSlots');
    const type = str(card, 'cardType');
    if (!type || slots.length === 0) return null;

    if (slots.includes(type)) {
      return { verdict: 'compatible', message: `Die Kamera hat einen ${type}-Slot.` };
    }

    // SD cards stay backwards compatible — they just run at the slower standard.
    const sdSlots = slots.filter((slot) => slot.startsWith('SD '));
    if (type.startsWith('SD ') && sdSlots.length > 0) {
      const slower = type === 'SD UHS-I' ? type : sdSlots.join(' / ');
      return {
        verdict: 'partial',
        message: `${type} passt in den ${sdSlots.join(' / ')}-Slot, läuft dort aber nur mit ${slower}-Tempo.`,
        hint: 'Für Serienbilder und hohe Videodatenraten lohnt eine Karte im Standard des Slots.',
      };
    }

    return {
      verdict: 'incompatible',
      message: `Die Kamera hat keinen Slot für ${type}.`,
      hint: `Unterstützt werden: ${slots.join(', ')}.`,
    };
  },
};

const hotShoeRule: Rule = {
  id: 'camera.hot-shoe',
  domain: 'camera',
  aspect: 'Blitzschuh',
  kind: 'fit',
  between: ['camera-body', 'flash'],
  check(body, flash) {
    const bodyShoe = str(body, 'shoe');
    const flashShoe = str(flash, 'shoe');
    if (!bodyShoe || !flashShoe) return null;

    const legacy = 'Sony Auto-Lock (Minolta)';
    if (bodyShoe !== flashShoe && (bodyShoe === legacy || flashShoe === legacy)) {
      return {
        verdict: 'incompatible',
        message: `Der Blitzfuß (${flashShoe}) passt mechanisch nicht in den Schuh der Kamera (${bodyShoe}).`,
        hint: 'Es gibt Schuh-Adapter, sie übertragen aber nur den Zündkontakt.',
      };
    }

    const bodyTtl = str(body, 'ttl');
    const flashTtl = str(flash, 'ttl');

    if (flashTtl === 'manuell') {
      return {
        verdict: 'partial',
        message:
          'Der Blitz passt auf den Schuh, arbeitet aber nur manuell — die Kamera steuert ihn nicht.',
        hint: 'Leistung am Blitz einstellen oder eine TTL-Version für dein System wählen.',
      };
    }

    if (bodyTtl && flashTtl && bodyTtl !== flashTtl) {
      return {
        verdict: 'partial',
        message: `Der Blitz spricht ${flashTtl}, die Kamera ${bodyTtl}: die TTL-Automatik funktioniert nicht.`,
        hint: `Im manuellen Modus nutzbar. Für volle Automatik die ${bodyTtl}-Variante des Blitzes kaufen.`,
      };
    }

    return {
      verdict: 'compatible',
      message: `Blitzschuh und ${bodyTtl ?? 'TTL'}-Steuerung passen zusammen.`,
    };
  },
};

const tripodRule: Rule = {
  id: 'camera.tripod',
  domain: 'camera',
  aspect: 'Stativ',
  kind: 'fit',
  between: ['camera-body', 'tripod'],
  check(body, tripod) {
    const screw = str(tripod, 'screw');
    if (screw && screw !== '1/4"-20') {
      return {
        verdict: 'incompatible',
        message: `Das Stativ hat eine ${screw}-Schraube, Kameras haben ein 1/4"-20-Gewinde.`,
        hint: 'Eine Reduzierhülse 3/8" auf 1/4" löst das für wenige Euro.',
      };
    }

    const weight = num(body, 'weightG');
    const maxLoad = num(tripod, 'maxLoadKg');
    if (weight === undefined || maxLoad === undefined) return null;

    const reserveG = maxLoad * 1000 - weight;
    if (reserveG < 1500) {
      return {
        verdict: 'partial',
        message: `Das Stativ trägt ${de(maxLoad)} kg, allein das Gehäuse wiegt ${weight} g — für schwere Objektive bleibt kaum Reserve.`,
        hint: 'Für Tele- oder lichtstarke Zooms ein Stativ ab etwa 6 kg Traglast wählen.',
      };
    }

    return {
      verdict: 'compatible',
      message: `1/4"-20-Gewinde und ${de(maxLoad)} kg Traglast passen zu diesem Gehäuse.`,
    };
  },
};

const batteryRule: Rule = {
  id: 'camera.battery',
  domain: 'camera',
  aspect: 'Akku',
  kind: 'fit',
  between: ['camera-body', 'camera-battery'],
  check(body, battery) {
    const bodyBattery = str(body, 'battery');
    const model = str(battery, 'model');
    if (!bodyBattery || !model) return null;
    return bodyBattery === model
      ? { verdict: 'compatible', message: `${model} ist der Akkutyp dieser Kamera.` }
      : {
          verdict: 'incompatible',
          message: `Die Kamera nutzt ${bodyBattery}, der Akku ist ein ${model}.`,
          hint: `Achte beim Kauf auf die Bezeichnung ${bodyBattery}.`,
        };
  },
};

export const cameraDomain: DomainDef = {
  id: 'camera',
  label: 'Kamera & Objektive',
  tagline: 'Bajonett, Bildkreis, Filter, Karten, Blitz',
  icon: '📷',
  categories: [
    {
      id: 'camera-body',
      label: 'Kameragehäuse',
      icon: '📷',
      fields: [
        { key: 'mount', label: 'Bajonett', type: 'select', options: MOUNTS, required: true },
        { key: 'sensor', label: 'Sensorgröße', type: 'select', options: SENSORS, required: true },
        {
          key: 'cropFactor',
          label: 'Crop-Faktor',
          type: 'number',
          help: 'Nur nötig, wenn er vom Standard abweicht.',
        },
        { key: 'cardSlots', label: 'Kartenslots', type: 'multiselect', options: CARD_TYPES },
        { key: 'shoe', label: 'Blitzschuh', type: 'select', options: SHOES },
        { key: 'ttl', label: 'TTL-System', type: 'select', options: TTL_SYSTEMS },
        { key: 'battery', label: 'Akkutyp', type: 'text', help: 'z. B. NP-FZ100' },
        { key: 'weightG', label: 'Gewicht', type: 'number', unit: 'g' },
      ],
    },
    {
      id: 'lens',
      label: 'Objektiv',
      icon: '🔭',
      fields: [
        { key: 'mount', label: 'Bajonett', type: 'select', options: MOUNTS, required: true },
        {
          key: 'imageCircle',
          label: 'Bildkreis',
          type: 'select',
          options: SENSORS,
          required: true,
        },
        { key: 'filterThreadMm', label: 'Filtergewinde', type: 'number', unit: 'mm' },
        { key: 'focalLength', label: 'Brennweite', type: 'text', help: 'z. B. 24–70 mm' },
        { key: 'aperture', label: 'Lichtstärke', type: 'text', help: 'z. B. f/2.8' },
        { key: 'weightG', label: 'Gewicht', type: 'number', unit: 'g' },
      ],
    },
    {
      id: 'lens-adapter',
      label: 'Bajonett-Adapter',
      icon: '🔗',
      fields: [
        {
          key: 'mountFrom',
          label: 'Objektivseite',
          type: 'select',
          options: MOUNTS,
          required: true,
        },
        { key: 'mountTo', label: 'Kameraseite', type: 'select', options: MOUNTS, required: true },
        { key: 'autofocus', label: 'Überträgt Autofokus', type: 'boolean' },
      ],
    },
    {
      id: 'filter',
      label: 'Filter',
      icon: '🌓',
      fields: [
        { key: 'threadMm', label: 'Gewinde', type: 'number', unit: 'mm', required: true },
        {
          key: 'filterType',
          label: 'Typ',
          type: 'select',
          options: ['UV / Schutz', 'Polfilter', 'ND', 'Variabler ND', 'Schwarzblende'],
        },
      ],
    },
    {
      id: 'step-up-ring',
      label: 'Step-up-Ring',
      icon: '⭕',
      fields: [
        { key: 'fromMm', label: 'Objektivseite', type: 'number', unit: 'mm', required: true },
        { key: 'toMm', label: 'Filterseite', type: 'number', unit: 'mm', required: true },
      ],
    },
    {
      id: 'memory-card',
      label: 'Speicherkarte',
      icon: '💾',
      fields: [
        {
          key: 'cardType',
          label: 'Kartentyp',
          type: 'select',
          options: CARD_TYPES,
          required: true,
        },
        { key: 'capacityGb', label: 'Kapazität', type: 'number', unit: 'GB' },
        { key: 'speedMBs', label: 'Schreibrate', type: 'number', unit: 'MB/s' },
      ],
    },
    {
      id: 'flash',
      label: 'Blitz',
      icon: '⚡',
      fields: [
        { key: 'shoe', label: 'Blitzfuß', type: 'select', options: SHOES, required: true },
        { key: 'ttl', label: 'TTL-System', type: 'select', options: [...TTL_SYSTEMS, 'manuell'] },
        { key: 'guideNumber', label: 'Leitzahl', type: 'number' },
      ],
    },
    {
      id: 'tripod',
      label: 'Stativ',
      icon: '🦿',
      fields: [
        { key: 'screw', label: 'Schraube', type: 'select', options: ['1/4"-20', '3/8"-16'] },
        { key: 'maxLoadKg', label: 'Traglast', type: 'number', unit: 'kg' },
        { key: 'weightG', label: 'Gewicht', type: 'number', unit: 'g' },
      ],
    },
    {
      id: 'camera-battery',
      label: 'Kamera-Akku',
      icon: '🔋',
      fields: [
        { key: 'model', label: 'Modellbezeichnung', type: 'text', required: true },
        { key: 'capacityMah', label: 'Kapazität', type: 'number', unit: 'mAh' },
      ],
    },
  ],
  rules: [
    mountRule,
    imageCircleRule,
    adapterBodyRule,
    adapterLensRule,
    filterThreadRule,
    stepUpLensRule,
    stepUpFilterRule,
    cardSlotRule,
    hotShoeRule,
    tripodRule,
    batteryRule,
  ],
};
