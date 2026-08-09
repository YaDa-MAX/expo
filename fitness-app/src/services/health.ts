import { Platform } from 'react-native';

import { getExercise } from '@/content';
import { estimateKcal } from '@/domain/energy';
import type { WorkoutLog } from '@/domain/types';

/**
 * Apple Health export.
 *
 * HealthKit is not part of the Expo SDK. The free, MIT-licensed
 * `@kingstinct/react-native-healthkit` covers it, but it is a native module:
 * it only works in a development build or a release build, never in Expo Go.
 * The module is therefore optional — the app loads it if it is installed and
 * degrades to a clear message if it is not.
 *
 * Setup:
 *   npx expo install @kingstinct/react-native-healthkit
 *   npx expo prebuild && npx expo run:ios
 */

interface HealthKitModule {
  isHealthDataAvailable: () => Promise<boolean>;
  requestAuthorization: (share: string[], read: string[]) => Promise<boolean>;
  saveWorkoutSample: (
    activityType: number,
    samples: unknown[],
    start: Date,
    end: Date,
    options?: Record<string, unknown>
  ) => Promise<unknown>;
}

let cached: HealthKitModule | null | undefined;

function loadHealthKit(): HealthKitModule | null {
  if (cached !== undefined) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const module = require('@kingstinct/react-native-healthkit');
    cached = (module?.default ?? module) as HealthKitModule;
  } catch {
    cached = null;
  }
  return cached;
}

export type HealthStatus = 'ready' | 'unsupported-platform' | 'module-missing' | 'unauthorized';

export async function healthStatus(): Promise<HealthStatus> {
  if (Platform.OS !== 'ios') return 'unsupported-platform';
  const kit = loadHealthKit();
  if (!kit) return 'module-missing';
  try {
    return (await kit.isHealthDataAvailable()) ? 'ready' : 'unauthorized';
  } catch {
    return 'unauthorized';
  }
}

export const HEALTH_STATUS_MESSAGES: Record<HealthStatus, string> = {
  ready: 'Apple Health ist verbunden. Abgeschlossene Einheiten werden als Workout exportiert.',
  'unsupported-platform': 'Apple Health gibt es nur auf iOS. Auf Android bleibt das Training lokal gespeichert.',
  'module-missing':
    'Apple Health braucht das kostenlose Modul @kingstinct/react-native-healthkit und einen Development Build. In Expo Go ist der Export nicht verfügbar.',
  unauthorized: 'Apple Health hat den Zugriff noch nicht erlaubt. Erteile die Freigabe in den iOS-Einstellungen.',
};

/** `HKWorkoutActivityType.boxing` and friends. */
const ACTIVITY_TYPES: Record<string, number> = {
  boxing: 20,
  rowing: 35,
  running: 37,
  general: 3000,
};

export interface HealthExportResult {
  exported: boolean;
  status: HealthStatus;
  message: string;
}

/** Writes one finished session to Apple Health. Safe to call on any platform. */
export async function exportWorkout(log: WorkoutLog, bodyweightKg: number): Promise<HealthExportResult> {
  const status = await healthStatus();
  if (status !== 'ready') {
    return { exported: false, status, message: HEALTH_STATUS_MESSAGES[status] };
  }

  const kit = loadHealthKit();
  if (!kit) return { exported: false, status: 'module-missing', message: HEALTH_STATUS_MESSAGES['module-missing'] };

  try {
    await kit.requestAuthorization(['HKWorkoutTypeIdentifier', 'HKQuantityTypeIdentifierActiveEnergyBurned'], []);
    const end = new Date(`${log.date}T12:00:00`);
    const start = new Date(end.getTime() - log.durationSeconds * 1000);
    await kit.saveWorkoutSample(ACTIVITY_TYPES[log.sportId] ?? ACTIVITY_TYPES.general, [], start, end, {
      totalEnergyBurned: estimateKcal(log, getExercise, bodyweightKg),
      metadata: { HKWorkoutBrandName: 'Iron Coach' },
    });
    return { exported: true, status, message: 'Training nach Apple Health exportiert.' };
  } catch (error) {
    return {
      exported: false,
      status: 'unauthorized',
      message: `Export nach Apple Health fehlgeschlagen: ${
        error instanceof Error ? error.message : 'unbekannter Fehler'
      }. Prüfe die Freigaben unter Einstellungen › Datenschutz › Health.`,
    };
  }
}
