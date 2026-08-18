import { de, num, str } from './attributes';
import type { DomainDef, Rule } from './types';

const BATTERY_SYSTEMS = [
  'Bosch Professional 18V',
  'Bosch Professional 12V',
  'Bosch Home & Garden 18V',
  'Makita LXT 18V',
  'Makita XGT 40V',
  'Makita CXT 12V',
  'DeWalt XR 18V',
  'DeWalt XR FlexVolt 54V',
  'Einhell Power X-Change 18V',
  'Metabo CAS 18V',
  'Milwaukee M18',
  'Milwaukee M12',
  'Festool 18V',
  'Hilti Nuron 22V',
  'Ryobi ONE+ 18V',
  'Parkside X 20 V Team',
  'Netzbetrieb',
];

const ACCESSORY_MOUNTS = [
  'Schnellspannfutter',
  'SDS-plus',
  'SDS-max',
  '1/4" Innensechskant',
  'Kreissägeblatt',
  'T-Schaft',
  'Säbelsäge (Universalschaft)',
  'Multitool (Starlock)',
  'Trenn-/Schruppscheibe',
];
const SHANKS = ['Rundschaft', '1/4" Sechskant', 'SDS-plus', 'SDS-max'];
const BLADE_MOUNTS = [
  'Kreissägeblatt',
  'T-Schaft',
  'Säbelsäge (Universalschaft)',
  'Multitool (Starlock)',
  'Trenn-/Schruppscheibe',
];
const DRIVE_SIZES = ['1/4"', '3/8"', '1/2"', '3/4"'];

const batterySystemRule: Rule = {
  id: 'tools.battery-system',
  domain: 'tools',
  aspect: 'Akkusystem',
  kind: 'fit',
  between: ['power-tool', 'tool-battery'],
  check(tool, battery) {
    const toolSystem = str(tool, 'batterySystem');
    const batterySystem = str(battery, 'batterySystem');
    if (!toolSystem || !batterySystem || toolSystem === 'Netzbetrieb') return null;

    if (toolSystem !== batterySystem) {
      return {
        verdict: 'incompatible',
        message: `Der Akku gehört zum System ${batterySystem}, das Werkzeug zu ${toolSystem}.`,
        hint: `Akkuaufnahmen sind pro System eigen — auch bei gleicher Spannung und gleichem Hersteller. Es passen nur Akkus aus ${toolSystem}.`,
      };
    }

    const toolVolt = num(tool, 'voltageV');
    const batteryVolt = num(battery, 'voltageV');
    if (toolVolt !== undefined && batteryVolt !== undefined && toolVolt !== batteryVolt) {
      return {
        verdict: 'incompatible',
        message: `Das Werkzeug braucht ${toolVolt} V, der Akku liefert ${batteryVolt} V.`,
        hint: `Innerhalb von ${toolSystem} passt nur die ${toolVolt}-V-Baureihe.`,
      };
    }

    const capacity = num(battery, 'capacityAh');
    return {
      verdict: 'compatible',
      message: capacity
        ? `${batterySystem} mit ${de(capacity)} Ah — passt direkt auf das Werkzeug.`
        : `${batterySystem} — passt direkt auf das Werkzeug.`,
    };
  },
};

const chargerRule: Rule = {
  id: 'tools.charger',
  domain: 'tools',
  aspect: 'Ladegerät',
  kind: 'fit',
  between: ['charger', 'tool-battery'],
  check(charger, battery) {
    const chargerSystem = str(charger, 'batterySystem');
    const batterySystem = str(battery, 'batterySystem');
    if (!chargerSystem || !batterySystem) return null;

    if (chargerSystem !== batterySystem) {
      return {
        verdict: 'incompatible',
        message: `Das Ladegerät lädt ${chargerSystem}, der Akku gehört zu ${batterySystem}.`,
        hint: `Du brauchst ein Ladegerät aus dem System ${batterySystem}.`,
      };
    }

    const chargerVolt = num(charger, 'voltageV');
    const batteryVolt = num(battery, 'voltageV');
    if (chargerVolt !== undefined && batteryVolt !== undefined && chargerVolt !== batteryVolt) {
      return {
        verdict: 'incompatible',
        message: `Das Ladegerät ist für ${chargerVolt} V, der Akku hat ${batteryVolt} V.`,
      };
    }

    return {
      verdict: 'compatible',
      message: `Ladegerät und Akku gehören beide zu ${batterySystem}.`,
    };
  },
};

const chargerToolRule: Rule = {
  id: 'tools.charger-tool',
  domain: 'tools',
  aspect: 'Akkusystem',
  kind: 'fit',
  between: ['charger', 'power-tool'],
  check(charger, tool) {
    const chargerSystem = str(charger, 'batterySystem');
    const toolSystem = str(tool, 'batterySystem');
    if (!chargerSystem || !toolSystem || toolSystem === 'Netzbetrieb') return null;
    return chargerSystem === toolSystem
      ? { verdict: 'compatible', message: `Ladegerät und Werkzeug gehören beide zu ${toolSystem}.` }
      : {
          verdict: 'incompatible',
          message: `Das Ladegerät gehört zu ${chargerSystem}, das Werkzeug zu ${toolSystem}.`,
          hint: `Die Akkus dieses Werkzeugs laden nur in einem Gerät aus ${toolSystem}.`,
        };
  },
};

const chuckRule: Rule = {
  id: 'tools.chuck',
  domain: 'tools',
  aspect: 'Werkzeugaufnahme',
  kind: 'fit',
  between: ['power-tool', 'drill-bit'],
  check(tool, bit) {
    const mount = str(tool, 'accessoryMount');
    const shank = str(bit, 'shank');
    if (!mount || !shank) return null;

    if (mount === 'SDS-plus' || mount === 'SDS-max') {
      if (shank === mount) {
        return {
          verdict: 'compatible',
          message: `${shank}-Schaft in einer ${mount}-Aufnahme — passt und schlägt.`,
        };
      }
      return {
        verdict: 'incompatible',
        message: `Der Bohrer hat einen ${shank}, die Maschine eine ${mount}-Aufnahme.`,
        hint: `Ein Bohrfutter-Aufsatz mit ${mount}-Schaft nimmt Rundschaft-Bohrer auf — allerdings nur zum Bohren ohne Schlag.`,
      };
    }

    if (mount === 'Schnellspannfutter') {
      if (shank === 'Rundschaft' || shank === '1/4" Sechskant') {
        return { verdict: 'compatible', message: `Das Schnellspannfutter greift den ${shank}.` };
      }
      return {
        verdict: 'incompatible',
        message: `${shank}-Schäfte lassen sich in einem Schnellspannfutter nicht sicher spannen.`,
        hint: 'Dafür brauchst du eine Maschine mit passender Hammeraufnahme.',
      };
    }

    if (mount === '1/4" Innensechskant') {
      if (shank === '1/4" Sechskant') {
        return {
          verdict: 'compatible',
          message: 'Der 1/4"-Sechskant rastet direkt in der Aufnahme ein.',
        };
      }
      return {
        verdict: 'incompatible',
        message: `Die Aufnahme nimmt nur 1/4"-Sechskant auf, der Bohrer hat einen ${shank}.`,
        hint: 'Es gibt Rundschaft-Bohrer mit Sechskantschaft — oder du nutzt einen Bohrschrauber mit Bohrfutter.',
      };
    }

    return null;
  },
};

const bladeFitRule: Rule = {
  id: 'tools.blade-fit',
  domain: 'tools',
  aspect: 'Sägeblatt',
  kind: 'fit',
  between: ['power-tool', 'saw-blade'],
  check(tool, blade) {
    const mount = str(tool, 'accessoryMount');
    const bladeMount = str(blade, 'mount');
    if (!mount || !bladeMount) return null;
    // A drill is simply unrelated to a saw blade — only saws get an opinion.
    if (!BLADE_MOUNTS.includes(mount)) return null;

    if (mount !== bladeMount) {
      return {
        verdict: 'incompatible',
        message: `Das Blatt ist für „${bladeMount}“ gemacht, die Maschine nimmt „${mount}“ auf.`,
      };
    }

    if (mount === 'T-Schaft') {
      return {
        verdict: 'compatible',
        message: 'T-Schaft passt in die Schnellspannaufnahme der Stichsäge.',
      };
    }

    const toolDiameter = num(tool, 'bladeDiameterMm');
    const bladeDiameter = num(blade, 'diameterMm');
    if (toolDiameter === undefined || bladeDiameter === undefined) {
      return { verdict: 'compatible', message: 'Die Blattaufnahme passt.' };
    }

    if (bladeDiameter > toolDiameter) {
      return {
        verdict: 'incompatible',
        message: `Das Blatt misst ${bladeDiameter} mm, die Maschine ist für ${toolDiameter} mm gebaut.`,
        hint: `Größere Blätter passen nicht unter die Schutzhaube. Nimm ${toolDiameter} mm.`,
      };
    }
    if (bladeDiameter < toolDiameter) {
      return {
        verdict: 'partial',
        message: `Mit ${bladeDiameter} mm statt ${toolDiameter} mm sinkt die Schnitttiefe spürbar.`,
        hint: 'Läuft sicher, du verschenkst aber Schnitttiefe. Für den vollen Weg das Originalmaß nehmen.',
      };
    }
    return {
      verdict: 'compatible',
      message: `${bladeDiameter} mm ist genau das Maß dieser Maschine.`,
    };
  },
};

const bladeBoreRule: Rule = {
  id: 'tools.blade-bore',
  domain: 'tools',
  aspect: 'Bohrung',
  kind: 'fit',
  between: ['power-tool', 'saw-blade'],
  check(tool, blade) {
    const mount = str(tool, 'accessoryMount');
    if (!mount || mount !== str(blade, 'mount')) return null;
    const spindle = num(tool, 'bladeBoreMm');
    const bore = num(blade, 'boreMm');
    if (spindle === undefined || bore === undefined) return null;

    if (bore === spindle) {
      return { verdict: 'compatible', message: `Bohrung ${bore} mm sitzt direkt auf der Spindel.` };
    }
    if (bore > spindle) {
      return {
        verdict: 'partial',
        message: `Die Bohrung ist ${bore} mm, die Spindel misst ${spindle} mm.`,
        hint: `Ein Reduzierring ${bore}/${spindle} mm zentriert das Blatt — er liegt vielen Blättern bei.`,
      };
    }
    return {
      verdict: 'incompatible',
      message: `Die Bohrung ist mit ${bore} mm kleiner als die ${spindle}-mm-Spindel — das Blatt geht nicht auf.`,
      hint: `Nimm ein Blatt mit ${spindle} mm Bohrung.`,
    };
  },
};

const driveSizeRule: Rule = {
  id: 'tools.drive-size',
  domain: 'tools',
  aspect: 'Antriebsvierkant',
  kind: 'fit',
  between: ['ratchet', 'socket'],
  check(ratchet, socket, context) {
    const ratchetDrive = str(ratchet, 'driveSize');
    const socketDrive = str(socket, 'driveSize');
    if (!ratchetDrive || !socketDrive) return null;

    if (ratchetDrive === socketDrive) {
      return { verdict: 'compatible', message: `Beide haben ${ratchetDrive} Antrieb.` };
    }

    const adapter = context.inventory.find((gear) => {
      if (gear.category !== 'drive-adapter') return false;
      const from = str(gear, 'fromDrive');
      const to = str(gear, 'toDrive');
      return (
        (from === ratchetDrive && to === socketDrive) ||
        (from === socketDrive && to === ratchetDrive)
      );
    });

    if (adapter) {
      return {
        verdict: 'compatible',
        message: `Über deinen Adapter „${adapter.name}“ passt die ${socketDrive}-Nuss auf die ${ratchetDrive}-Ratsche.`,
      };
    }

    return {
      verdict: 'partial',
      message: `Die Nuss hat ${socketDrive}, die Ratsche ${ratchetDrive}.`,
      hint: `Ein Vierkant-Adapter ${ratchetDrive} auf ${socketDrive} kostet wenige Euro. Beachte: Ein großer Antrieb auf kleiner Nuss verleitet zu zu hohem Drehmoment.`,
    };
  },
};

const adapterRatchetRule: Rule = {
  id: 'tools.adapter-ratchet',
  domain: 'tools',
  aspect: 'Adapter (Ratschenseite)',
  kind: 'fit',
  between: ['drive-adapter', 'ratchet'],
  check(adapter, ratchet) {
    const from = str(adapter, 'fromDrive');
    const drive = str(ratchet, 'driveSize');
    if (!from || !drive) return null;
    return from === drive
      ? { verdict: 'compatible', message: `Der Adapter steckt auf ${drive}.` }
      : {
          verdict: 'incompatible',
          message: `Der Adapter erwartet ${from} auf der Antriebsseite, die Ratsche hat ${drive}.`,
        };
  },
};

const adapterSocketRule: Rule = {
  id: 'tools.adapter-socket',
  domain: 'tools',
  aspect: 'Adapter (Nussseite)',
  kind: 'fit',
  between: ['drive-adapter', 'socket'],
  check(adapter, socket) {
    const to = str(adapter, 'toDrive');
    const drive = str(socket, 'driveSize');
    if (!to || !drive) return null;
    return to === drive
      ? { verdict: 'compatible', message: `Der Adapter gibt ${drive} aus — die Nuss passt.` }
      : {
          verdict: 'incompatible',
          message: `Der Adapter gibt ${to} aus, die Nuss braucht ${drive}.`,
        };
  },
};

export const toolsDomain: DomainDef = {
  id: 'tools',
  label: 'Werkzeug',
  tagline: 'Akkusystem, Aufnahme, Blattgröße, Vierkant',
  icon: '🔧',
  categories: [
    {
      id: 'power-tool',
      label: 'Elektrowerkzeug',
      icon: '🪛',
      fields: [
        {
          key: 'batterySystem',
          label: 'Akkusystem',
          type: 'select',
          options: BATTERY_SYSTEMS,
          required: true,
        },
        { key: 'voltageV', label: 'Spannung', type: 'number', unit: 'V' },
        {
          key: 'accessoryMount',
          label: 'Werkzeugaufnahme',
          type: 'select',
          options: ACCESSORY_MOUNTS,
        },
        { key: 'bladeDiameterMm', label: 'Sägeblattgröße', type: 'number', unit: 'mm' },
        { key: 'bladeBoreMm', label: 'Spindelbohrung', type: 'number', unit: 'mm' },
      ],
    },
    {
      id: 'tool-battery',
      label: 'Akku',
      icon: '🔋',
      fields: [
        {
          key: 'batterySystem',
          label: 'Akkusystem',
          type: 'select',
          options: BATTERY_SYSTEMS,
          required: true,
        },
        { key: 'voltageV', label: 'Spannung', type: 'number', unit: 'V', required: true },
        { key: 'capacityAh', label: 'Kapazität', type: 'number', unit: 'Ah' },
      ],
    },
    {
      id: 'charger',
      label: 'Ladegerät',
      icon: '🔌',
      fields: [
        {
          key: 'batterySystem',
          label: 'Akkusystem',
          type: 'select',
          options: BATTERY_SYSTEMS,
          required: true,
        },
        { key: 'voltageV', label: 'Spannung', type: 'number', unit: 'V' },
      ],
    },
    {
      id: 'drill-bit',
      label: 'Bohrer oder Bit',
      icon: '🪚',
      fields: [
        { key: 'shank', label: 'Schaft', type: 'select', options: SHANKS, required: true },
        { key: 'diameterMm', label: 'Durchmesser', type: 'number', unit: 'mm' },
      ],
    },
    {
      id: 'saw-blade',
      label: 'Sägeblatt',
      icon: '⚙️',
      fields: [
        { key: 'mount', label: 'Aufnahme', type: 'select', options: BLADE_MOUNTS, required: true },
        { key: 'diameterMm', label: 'Durchmesser', type: 'number', unit: 'mm' },
        { key: 'boreMm', label: 'Bohrung', type: 'number', unit: 'mm' },
        { key: 'teeth', label: 'Zähne', type: 'number' },
      ],
    },
    {
      id: 'ratchet',
      label: 'Ratsche',
      icon: '🔩',
      fields: [
        {
          key: 'driveSize',
          label: 'Antrieb',
          type: 'select',
          options: DRIVE_SIZES,
          required: true,
        },
      ],
    },
    {
      id: 'socket',
      label: 'Steckschlüssel',
      icon: '🛠️',
      fields: [
        {
          key: 'driveSize',
          label: 'Antrieb',
          type: 'select',
          options: DRIVE_SIZES,
          required: true,
        },
        { key: 'sizeRange', label: 'Schlüsselweiten', type: 'text', help: 'z. B. 10–24 mm' },
      ],
    },
    {
      id: 'drive-adapter',
      label: 'Vierkant-Adapter',
      icon: '🔗',
      fields: [
        {
          key: 'fromDrive',
          label: 'Antriebsseite',
          type: 'select',
          options: DRIVE_SIZES,
          required: true,
        },
        {
          key: 'toDrive',
          label: 'Nussseite',
          type: 'select',
          options: DRIVE_SIZES,
          required: true,
        },
      ],
    },
  ],
  rules: [
    batterySystemRule,
    chargerRule,
    chargerToolRule,
    chuckRule,
    bladeFitRule,
    bladeBoreRule,
    driveSizeRule,
    adapterRatchetRule,
    adapterSocketRule,
  ],
};
