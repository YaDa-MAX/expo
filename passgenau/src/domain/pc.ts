import { de, hasList, num, numList, str, strList } from './attributes';
import type { DomainDef, Rule } from './types';

const SOCKETS = ['AM5', 'AM4', 'LGA1851', 'LGA1700', 'LGA1200', 'sTR5'];
const BOARD_FORM_FACTORS = ['E-ATX', 'ATX', 'Micro-ATX', 'Mini-ITX'];
const MEMORY_TYPES = ['DDR5', 'DDR4'];
const PSU_FORM_FACTORS = ['ATX', 'SFX', 'SFX-L'];
const COOLER_TYPES = ['Luft', 'AiO'];
const STORAGE_INTERFACES = ['M.2 NVMe', 'M.2 SATA', 'SATA 2,5"'];
const GPU_CONNECTORS = ['ohne', '1× 8-Pin', '2× 8-Pin', '3× 8-Pin', '1× 12V-2x6'];

/** Speed a module runs at without a BIOS profile. Above that, EXPO/XMP is needed. */
const JEDEC_BASELINE: Record<string, number> = { DDR5: 5600, DDR4: 3200 };

const socketRule: Rule = {
  id: 'pc.socket',
  domain: 'pc',
  aspect: 'Sockel',
  kind: 'fit',
  between: ['cpu', 'motherboard'],
  check(cpu, board) {
    const cpuSocket = str(cpu, 'socket');
    const boardSocket = str(board, 'socket');
    if (!cpuSocket || !boardSocket) return null;
    return cpuSocket === boardSocket
      ? { verdict: 'compatible', message: `Beide nutzen Sockel ${cpuSocket}.` }
      : {
          verdict: 'incompatible',
          message: `Die CPU sitzt auf ${cpuSocket}, das Mainboard auf ${boardSocket}.`,
          hint: `Für diese CPU brauchst du ein Mainboard mit Sockel ${cpuSocket}.`,
        };
  },
};

const memoryTypeBoardRule: Rule = {
  id: 'pc.memory-type-board',
  domain: 'pc',
  aspect: 'Speichertyp',
  kind: 'fit',
  between: ['ram', 'motherboard'],
  check(ram, board) {
    const ramType = str(ram, 'memoryType');
    const boardType = str(board, 'memoryType');
    if (!ramType || !boardType) return null;
    return ramType === boardType
      ? { verdict: 'compatible', message: `${ramType}-Module passen in die Bänke des Mainboards.` }
      : {
          verdict: 'incompatible',
          message: `Die Module sind ${ramType}, das Mainboard nimmt ${boardType} auf.`,
          hint: `${ramType} und ${boardType} haben unterschiedliche Kerben und lassen sich nicht tauschen — du brauchst ${boardType}-Module.`,
        };
  },
};

const memoryTypeCpuRule: Rule = {
  id: 'pc.memory-type-cpu',
  domain: 'pc',
  aspect: 'Speicher-Controller',
  kind: 'fit',
  between: ['ram', 'cpu'],
  check(ram, cpu) {
    const ramType = str(ram, 'memoryType');
    const supported = strList(cpu, 'memoryTypes');
    if (!ramType || supported.length === 0) return null;
    return supported.includes(ramType)
      ? { verdict: 'compatible', message: `Der Speichercontroller der CPU unterstützt ${ramType}.` }
      : {
          verdict: 'incompatible',
          message: `Die CPU unterstützt nur ${supported.join(' oder ')}, die Module sind ${ramType}.`,
          hint: `Wähle ${supported.join('- oder ')}-Module.`,
        };
  },
};

const memorySpeedRule: Rule = {
  id: 'pc.memory-speed',
  domain: 'pc',
  aspect: 'Speichertakt',
  kind: 'fit',
  between: ['ram', 'motherboard'],
  check(ram, board) {
    const ramType = str(ram, 'memoryType');
    const speed = num(ram, 'speedMts');
    if (!ramType || speed === undefined || str(board, 'memoryType') !== ramType) return null;

    const baseline = JEDEC_BASELINE[ramType];
    if (baseline === undefined || speed <= baseline) return null;

    return {
      verdict: 'compatible',
      message: `${ramType}-${speed} liegt über dem Standardtakt von ${baseline} MT/s.`,
      hint: 'Ohne aktiviertes EXPO- bzw. XMP-Profil im BIOS läuft der Speicher langsamer als beworben.',
    };
  },
};

const coolerSocketRule: Rule = {
  id: 'pc.cooler-socket',
  domain: 'pc',
  aspect: 'Kühlermontage',
  kind: 'fit',
  between: ['cooler', 'cpu'],
  check(cooler, cpu) {
    const sockets = strList(cooler, 'sockets');
    const socket = str(cpu, 'socket');
    if (sockets.length === 0 || !socket) return null;

    if (!sockets.includes(socket)) {
      return {
        verdict: 'incompatible',
        message: `Der Kühler bringt Halterungen für ${sockets.join(', ')} mit, die CPU sitzt auf ${socket}.`,
        hint: `Viele Hersteller liefern ein ${socket}-Montagekit einzeln nach.`,
      };
    }

    const rating = num(cooler, 'tdpRatingW');
    const tdp = num(cpu, 'tdpW');
    if (rating !== undefined && tdp !== undefined && rating < tdp) {
      return {
        verdict: 'partial',
        message: `Der Kühler ist für rund ${rating} W ausgelegt, die CPU gibt bis zu ${tdp} W ab.`,
        hint: 'Unter Volllast wird die CPU takten müssen. Ein stärkerer Kühler oder ein niedrigeres Power-Limit hilft.',
      };
    }

    return {
      verdict: 'compatible',
      message: `Der Kühler passt auf ${socket} und ist stark genug.`,
    };
  },
};

const coolerClearanceRule: Rule = {
  id: 'pc.cooler-clearance',
  domain: 'pc',
  aspect: 'Kühler im Gehäuse',
  kind: 'fit',
  between: ['cooler', 'case'],
  check(cooler, pcCase) {
    if (str(cooler, 'type') === 'AiO') {
      const radiator = num(cooler, 'radiatorMm');
      if (radiator === undefined || !hasList(pcCase, 'radiatorMm')) return null;

      const supported = numList(pcCase, 'radiatorMm');
      if (supported.includes(radiator)) {
        return {
          verdict: 'compatible',
          message: `Das Gehäuse nimmt einen ${radiator}-mm-Radiator auf.`,
        };
      }
      return {
        verdict: 'incompatible',
        message: `Der Radiator ist ${radiator} mm lang, so einen Platz hat das Gehäuse nicht.`,
        hint: supported.length
          ? `Möglich sind Radiatoren mit ${supported.join(', ')} mm.`
          : 'Dieses Gehäuse nimmt keine Radiatoren auf — hier passt nur ein Luftkühler.',
      };
    }

    const height = num(cooler, 'heightMm');
    const maxHeight = num(pcCase, 'maxCoolerHeightMm');
    if (height === undefined || maxHeight === undefined) return null;

    if (height > maxHeight) {
      return {
        verdict: 'incompatible',
        message: `Der Kühler ist ${height} mm hoch, das Gehäuse erlaubt ${maxHeight} mm.`,
        hint: `Es passen Kühler bis ${maxHeight} mm oder eine AiO.`,
      };
    }
    if (maxHeight - height < 5) {
      return {
        verdict: 'partial',
        message: `Nur ${maxHeight - height} mm Luft zwischen Kühler und Seitenteil.`,
        hint: 'Vor dem Kauf die Herstellerangaben beider Teile gegenprüfen.',
      };
    }
    return {
      verdict: 'compatible',
      message: `${height} mm Kühler in einem Gehäuse für ${maxHeight} mm.`,
    };
  },
};

const ramClearanceRule: Rule = {
  id: 'pc.ram-clearance',
  domain: 'pc',
  aspect: 'Speicherhöhe',
  kind: 'fit',
  between: ['ram', 'cooler'],
  check(ram, cooler) {
    const height = num(ram, 'heightMm');
    const clearance = num(cooler, 'ramClearanceMm');
    if (height === undefined || clearance === undefined) return null;
    return height > clearance
      ? {
          verdict: 'partial',
          message: `Die Module sind ${height} mm hoch, unter dem Kühler sind nur ${clearance} mm frei.`,
          hint: 'Der Lüfter lässt sich meist höher setzen, oder du nimmst Module mit flachem Kühlkörper.',
        }
      : { verdict: 'compatible', message: `${height} mm hohe Module passen unter den Kühler.` };
  },
};

const boardCaseRule: Rule = {
  id: 'pc.board-case',
  domain: 'pc',
  aspect: 'Formfaktor',
  kind: 'fit',
  between: ['motherboard', 'case'],
  check(board, pcCase) {
    const formFactor = str(board, 'formFactor');
    const supported = strList(pcCase, 'formFactors');
    if (!formFactor || supported.length === 0) return null;
    return supported.includes(formFactor)
      ? { verdict: 'compatible', message: `${formFactor} ist im Gehäuse vorgesehen.` }
      : {
          verdict: 'incompatible',
          message: `Das Mainboard ist ${formFactor}, das Gehäuse nimmt ${supported.join(', ')} auf.`,
          hint: `Passend wäre ein Board im Format ${supported.join(' oder ')}.`,
        };
  },
};

const psuCaseRule: Rule = {
  id: 'pc.psu-case',
  domain: 'pc',
  aspect: 'Netzteilformat',
  kind: 'fit',
  between: ['psu', 'case'],
  check(psu, pcCase) {
    const formFactor = str(psu, 'formFactor');
    const supported = strList(pcCase, 'psuFormFactors');
    if (!formFactor || supported.length === 0) return null;
    return supported.includes(formFactor)
      ? { verdict: 'compatible', message: `Das Gehäuse ist für ${formFactor}-Netzteile gebohrt.` }
      : {
          verdict: 'incompatible',
          message: `Das Netzteil ist ${formFactor}, der Käfig im Gehäuse ist für ${supported.join(', ')}.`,
          hint: `${formFactor}-auf-${supported[0]}-Adapterbleche gibt es, sie kosten aber Platz.`,
        };
  },
};

const psuPowerRule: Rule = {
  id: 'pc.psu-power',
  domain: 'pc',
  aspect: 'Netzteilleistung',
  kind: 'fit',
  between: ['psu', 'gpu'],
  check(psu, gpu) {
    const wattage = num(psu, 'wattageW');
    const recommended = num(gpu, 'recommendedPsuW');
    if (wattage === undefined || recommended === undefined) return null;

    if (wattage >= recommended) {
      return {
        verdict: 'compatible',
        message: `${wattage} W decken die Empfehlung von ${recommended} W ab.`,
      };
    }
    if (wattage >= recommended - 100) {
      return {
        verdict: 'partial',
        message: `Das Netzteil liefert ${wattage} W, empfohlen sind ${recommended} W.`,
        hint: 'Mit sparsamer CPU meist stabil, bei Lastspitzen kann die Schutzschaltung auslösen.',
      };
    }
    return {
      verdict: 'incompatible',
      message: `${wattage} W reichen für diese Karte nicht, empfohlen sind ${recommended} W.`,
      hint: `Plane ein Netzteil ab ${recommended} W ein.`,
    };
  },
};

const psuConnectorRule: Rule = {
  id: 'pc.psu-connector',
  domain: 'pc',
  aspect: 'Stromstecker',
  kind: 'fit',
  between: ['psu', 'gpu'],
  check(psu, gpu) {
    const required = str(gpu, 'powerConnector');
    if (!required || required === 'ohne') return null;

    const match = /^(\d+)×\s*(.+)$/.exec(required);
    if (!match) return null;
    const count = Number(match[1]);
    const type = match[2];

    const available = type.includes('12V')
      ? num(psu, 'connector12v2x6')
      : num(psu, 'connectorPcie8');
    if (available === undefined) return null;

    if (available >= count) {
      return {
        verdict: 'compatible',
        message: `Das Netzteil hat ${available}× ${type} — die Karte braucht ${count}×.`,
      };
    }

    const eightPin = num(psu, 'connectorPcie8') ?? 0;
    if (type.includes('12V') && eightPin >= 2) {
      return {
        verdict: 'partial',
        message: `Das Netzteil hat keinen ${type}-Anschluss, aber ${eightPin}× 8-Pin.`,
        hint: 'Der beiliegende Adapter funktioniert; ein ATX-3.1-Netzteil mit nativem Kabel ist die sauberere Lösung.',
      };
    }

    return {
      verdict: 'incompatible',
      message: `Die Karte braucht ${count}× ${type}, das Netzteil stellt ${available} bereit.`,
      hint: `Ein Netzteil mit ${count}× ${type} vermeidet Adapterketten.`,
    };
  },
};

const gpuClearanceRule: Rule = {
  id: 'pc.gpu-clearance',
  domain: 'pc',
  aspect: 'Grafikkartenlänge',
  kind: 'fit',
  between: ['gpu', 'case'],
  check(gpu, pcCase) {
    const length = num(gpu, 'lengthMm');
    const maxLength = num(pcCase, 'maxGpuLengthMm');
    if (length === undefined || maxLength === undefined) return null;

    if (length > maxLength) {
      return {
        verdict: 'incompatible',
        message: `Die Karte ist ${length} mm lang, das Gehäuse nimmt ${maxLength} mm auf.`,
        hint: `Es passen Karten bis ${maxLength} mm — oder ein größeres Gehäuse.`,
      };
    }
    const reserve = maxLength - length;
    if (reserve < 10) {
      return {
        verdict: 'partial',
        message: `Es bleiben ${reserve} mm Luft — das wird sehr knapp.`,
        hint: 'Frontlüfter oder Kabel an der Gehäusefront können die letzten Millimeter kosten.',
      };
    }
    return {
      verdict: 'compatible',
      message: `${length} mm Karte in einem Gehäuse für ${maxLength} mm.`,
    };
  },
};

const gpuSlotRule: Rule = {
  id: 'pc.gpu-slot',
  domain: 'pc',
  aspect: 'PCIe-Slot',
  kind: 'fit',
  between: ['gpu', 'motherboard'],
  check(gpu, board) {
    const gpuGen = num(gpu, 'pcieGen');
    const boardGen = num(board, 'pcieGen');
    if (gpuGen === undefined || boardGen === undefined) return null;
    if (gpuGen > boardGen) {
      return {
        verdict: 'compatible',
        message: `Die Karte kann PCIe ${de(gpuGen)}.0, der Slot liefert PCIe ${de(boardGen)}.0.`,
        hint: 'PCIe ist abwärtskompatibel; der Leistungsverlust liegt bei aktuellen Karten im niedrigen einstelligen Prozentbereich.',
      };
    }
    return {
      verdict: 'compatible',
      message: `Die Karte läuft im PCIe-${de(boardGen)}.0-Slot mit voller Anbindung.`,
    };
  },
};

const storageRule: Rule = {
  id: 'pc.storage',
  domain: 'pc',
  aspect: 'Anschluss',
  kind: 'fit',
  between: ['storage', 'motherboard'],
  check(storage, board) {
    const iface = str(storage, 'interface');
    if (!iface) return null;

    if (iface.startsWith('M.2')) {
      const slots = num(board, 'm2Slots') ?? 0;
      if (slots <= 0) {
        return {
          verdict: 'incompatible',
          message: 'Das Mainboard hat keinen M.2-Slot.',
          hint: 'Eine PCIe-Adapterkarte für M.2 löst das, belegt aber einen Erweiterungsslot.',
        };
      }
      const driveGen = num(storage, 'pcieGen');
      const boardGen = num(board, 'pcieGen');
      if (driveGen !== undefined && boardGen !== undefined && driveGen > boardGen) {
        return {
          verdict: 'compatible',
          message: `Die SSD kann PCIe ${de(driveGen)}.0, der M.2-Slot bietet PCIe ${de(boardGen)}.0.`,
          hint: `Sie läuft mit PCIe ${de(boardGen)}.0-Tempo — im Alltag kaum spürbar, aber du zahlst für ungenutzte Reserve.`,
        };
      }
      return { verdict: 'compatible', message: `Einer der ${slots} M.2-Slots nimmt die SSD auf.` };
    }

    const sataPorts = num(board, 'sataPorts') ?? 0;
    return sataPorts > 0
      ? { verdict: 'compatible', message: `Das Mainboard hat ${sataPorts} SATA-Ports.` }
      : {
          verdict: 'incompatible',
          message: 'Das Mainboard hat keinen SATA-Port.',
          hint: 'Nimm eine M.2-SSD oder einen SATA-Controller als Steckkarte.',
        };
  },
};

export const pcDomain: DomainDef = {
  id: 'pc',
  label: 'PC-Komponenten',
  tagline: 'Sockel, Speicher, Formfaktor, Watt und Millimeter',
  icon: '🖥️',
  categories: [
    {
      id: 'cpu',
      label: 'Prozessor',
      icon: '🧠',
      fields: [
        { key: 'socket', label: 'Sockel', type: 'select', options: SOCKETS, required: true },
        { key: 'memoryTypes', label: 'Speichertypen', type: 'multiselect', options: MEMORY_TYPES },
        { key: 'tdpW', label: 'Abwärme (TDP)', type: 'number', unit: 'W' },
        { key: 'pcieGen', label: 'PCIe-Generation', type: 'number' },
        { key: 'igpu', label: 'Grafikeinheit integriert', type: 'boolean' },
      ],
    },
    {
      id: 'motherboard',
      label: 'Mainboard',
      icon: '🧩',
      fields: [
        { key: 'socket', label: 'Sockel', type: 'select', options: SOCKETS, required: true },
        {
          key: 'formFactor',
          label: 'Formfaktor',
          type: 'select',
          options: BOARD_FORM_FACTORS,
          required: true,
        },
        {
          key: 'memoryType',
          label: 'Speichertyp',
          type: 'select',
          options: MEMORY_TYPES,
          required: true,
        },
        { key: 'memorySlots', label: 'Speicherbänke', type: 'number' },
        { key: 'm2Slots', label: 'M.2-Slots', type: 'number' },
        { key: 'sataPorts', label: 'SATA-Ports', type: 'number' },
        { key: 'pcieGen', label: 'PCIe-Generation', type: 'number' },
        { key: 'chipset', label: 'Chipsatz', type: 'text' },
      ],
    },
    {
      id: 'ram',
      label: 'Arbeitsspeicher',
      icon: '📊',
      fields: [
        {
          key: 'memoryType',
          label: 'Speichertyp',
          type: 'select',
          options: MEMORY_TYPES,
          required: true,
        },
        { key: 'speedMts', label: 'Takt', type: 'number', unit: 'MT/s' },
        { key: 'capacityGb', label: 'Kapazität', type: 'number', unit: 'GB' },
        { key: 'modules', label: 'Module', type: 'number' },
        { key: 'heightMm', label: 'Bauhöhe', type: 'number', unit: 'mm' },
      ],
    },
    {
      id: 'gpu',
      label: 'Grafikkarte',
      icon: '🎮',
      fields: [
        { key: 'lengthMm', label: 'Länge', type: 'number', unit: 'mm', required: true },
        { key: 'slots', label: 'Slotbreite', type: 'number' },
        { key: 'tdpW', label: 'Leistungsaufnahme', type: 'number', unit: 'W' },
        { key: 'powerConnector', label: 'Stromstecker', type: 'select', options: GPU_CONNECTORS },
        { key: 'recommendedPsuW', label: 'Empfohlenes Netzteil', type: 'number', unit: 'W' },
        { key: 'pcieGen', label: 'PCIe-Generation', type: 'number' },
      ],
    },
    {
      id: 'psu',
      label: 'Netzteil',
      icon: '🔌',
      fields: [
        { key: 'wattageW', label: 'Leistung', type: 'number', unit: 'W', required: true },
        {
          key: 'formFactor',
          label: 'Formfaktor',
          type: 'select',
          options: PSU_FORM_FACTORS,
          required: true,
        },
        { key: 'connector12v2x6', label: '12V-2x6-Anschlüsse', type: 'number' },
        { key: 'connectorPcie8', label: 'PCIe-8-Pin-Anschlüsse', type: 'number' },
      ],
    },
    {
      id: 'case',
      label: 'Gehäuse',
      icon: '🗄️',
      fields: [
        {
          key: 'formFactors',
          label: 'Mainboard-Formate',
          type: 'multiselect',
          options: BOARD_FORM_FACTORS,
        },
        { key: 'maxGpuLengthMm', label: 'Max. Grafikkartenlänge', type: 'number', unit: 'mm' },
        { key: 'maxCoolerHeightMm', label: 'Max. Kühlerhöhe', type: 'number', unit: 'mm' },
        {
          key: 'psuFormFactors',
          label: 'Netzteilformate',
          type: 'multiselect',
          options: PSU_FORM_FACTORS,
        },
        {
          key: 'radiatorMm',
          label: 'Radiatorgrößen',
          type: 'numberlist',
          unit: 'mm',
          help: 'z. B. 240, 280, 360',
        },
      ],
    },
    {
      id: 'cooler',
      label: 'CPU-Kühler',
      icon: '❄️',
      fields: [
        { key: 'sockets', label: 'Sockel', type: 'multiselect', options: SOCKETS, required: true },
        { key: 'type', label: 'Bauart', type: 'select', options: COOLER_TYPES, required: true },
        { key: 'heightMm', label: 'Höhe (Luftkühler)', type: 'number', unit: 'mm' },
        { key: 'radiatorMm', label: 'Radiator (AiO)', type: 'number', unit: 'mm' },
        { key: 'tdpRatingW', label: 'Kühlleistung', type: 'number', unit: 'W' },
        {
          key: 'ramClearanceMm',
          label: 'Freiraum über den Speicherbänken',
          type: 'number',
          unit: 'mm',
        },
      ],
    },
    {
      id: 'storage',
      label: 'Massenspeicher',
      icon: '💽',
      fields: [
        {
          key: 'interface',
          label: 'Anschluss',
          type: 'select',
          options: STORAGE_INTERFACES,
          required: true,
        },
        { key: 'pcieGen', label: 'PCIe-Generation', type: 'number' },
        { key: 'capacityGb', label: 'Kapazität', type: 'number', unit: 'GB' },
      ],
    },
  ],
  rules: [
    socketRule,
    memoryTypeBoardRule,
    memoryTypeCpuRule,
    memorySpeedRule,
    coolerSocketRule,
    coolerClearanceRule,
    ramClearanceRule,
    boardCaseRule,
    psuCaseRule,
    psuPowerRule,
    psuConnectorRule,
    gpuClearanceRule,
    gpuSlotRule,
    storageRule,
  ],
};
