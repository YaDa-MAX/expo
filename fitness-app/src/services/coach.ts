import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';

import type { AthleteSettings } from '@/domain/types';

/**
 * Audio and haptic cues for the runner. Everything is best-effort: a device
 * without a vibration motor or TTS voice simply stays silent instead of
 * breaking the session.
 */
export const coach = {
  speak(text: string, settings: Pick<AthleteSettings, 'voiceCues'>) {
    if (!settings.voiceCues) return;
    try {
      Speech.stop();
      Speech.speak(text, { language: 'de-DE', rate: 1.0, pitch: 1.0 });
    } catch {
      // Speech is a nice-to-have — never let it interrupt a workout.
    }
  },

  stopSpeaking() {
    try {
      Speech.stop();
    } catch {
      /* ignore */
    }
  },

  /** Short pulse for the last three seconds of a countdown. */
  tick(settings: Pick<AthleteSettings, 'haptics'>) {
    if (!settings.haptics) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  },

  /** Heavier pulse when a step changes. */
  transition(settings: Pick<AthleteSettings, 'haptics'>) {
    if (!settings.haptics) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  },

  finish(settings: Pick<AthleteSettings, 'haptics'>) {
    if (!settings.haptics) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  },
};
