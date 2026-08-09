import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { BUILT_IN_PROGRAMS, SPORTS, getProgram } from '@/content';
import { todayIso } from '@/domain/dates';
import { evaluateProgression, type ProgressionAction } from '@/domain/progression';
import type { AthleteSettings, IsoDate, Program, SportId, WorkoutLog } from '@/domain/types';

export interface ProgramProgress {
  level: number;
  /** Position in the milestone's day rotation. */
  dayIndex: number;
  /** Set when the app moved the athlete a level up or down. */
  lastChange?: { action: ProgressionAction; level: number; date: IsoDate; reason: string };
}

export const DEFAULT_SETTINGS: AthleteSettings = {
  name: '',
  bodyweightKg: 80,
  heightCm: 180,
  age: 30,
  goal: 'performance',
  equipment: [],
  restSecondsOverride: null,
  prepareSeconds: 10,
  autoAdvance: true,
  soundCues: true,
  voiceCues: true,
  haptics: true,
  healthExport: false,
};

interface AppState {
  hydrated: boolean;
  settings: AthleteSettings;
  activeSportId: SportId;
  activeProgramId: string;
  progress: Record<string, ProgramProgress>;
  logs: WorkoutLog[];
  /** Days the athlete confirmed as planned recovery — they keep the streak alive. */
  restDays: IsoDate[];
  customPrograms: Program[];
  /** Set right after a session that changed the milestone, cleared by the UI. */
  pendingCelebration: { programId: string; action: ProgressionAction; level: number; reason: string } | null;

  updateSettings: (patch: Partial<AthleteSettings>) => void;
  markRestDay: (date: IsoDate) => void;
  selectSport: (sportId: SportId) => void;
  selectProgram: (programId: string) => void;
  saveWorkout: (log: WorkoutLog) => ProgressionAction;
  deleteWorkout: (logId: string) => void;
  skipToNextDay: (programId?: string) => void;
  setLevel: (programId: string, level: number) => void;
  addCustomProgram: (program: Program) => void;
  removeCustomProgram: (programId: string) => void;
  clearCelebration: () => void;
  resetEverything: () => void;
}

export const programProgress = (state: AppState, programId: string): ProgramProgress =>
  state.progress[programId] ?? { level: 1, dayIndex: 0 };

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      settings: DEFAULT_SETTINGS,
      activeSportId: 'boxing',
      activeProgramId: BUILT_IN_PROGRAMS[0].id,
      progress: {},
      logs: [],
      restDays: [],
      customPrograms: [],
      pendingCelebration: null,

      updateSettings: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),

      markRestDay: (date) =>
        set((state) => ({ restDays: state.restDays.includes(date) ? state.restDays : [...state.restDays, date] })),

      selectSport: (sportId) => {
        const sport = SPORTS.find((entry) => entry.id === sportId);
        const custom = get().customPrograms.find((program) => program.sportId === sportId);
        const program = sport?.programs[0] ?? custom;
        set({ activeSportId: sportId, activeProgramId: program?.id ?? get().activeProgramId });
      },

      selectProgram: (programId) => {
        const program = getProgram(programId, get().customPrograms);
        if (!program) return;
        set({ activeProgramId: programId, activeSportId: program.sportId });
      },

      /**
       * Stores a session and re-evaluates the milestone. Hitting the targets
       * often enough moves the athlete up automatically — that is the "skip to
       * the next milestone" rule, applied without asking.
       */
      saveWorkout: (log) => {
        const state = get();
        const logs = [...state.logs.filter((entry) => entry.id !== log.id), log].sort((a, b) =>
          a.date.localeCompare(b.date)
        );
        const program = getProgram(log.programId, state.customPrograms);
        const current = programProgress(state, log.programId);

        if (!program) {
          set({ logs });
          return 'hold';
        }

        const milestone = program.milestones.find((entry) => entry.level === current.level) ?? program.milestones[0];
        const verdict = evaluateProgression({
          history: logs.filter((entry) => entry.programId === program.id),
          rule: milestone.advance,
          level: current.level,
          maxLevel: program.milestones.length,
          today: todayIso(),
        });

        const nextLevel =
          verdict.action === 'advance'
            ? current.level + 1
            : verdict.action === 'regress'
              ? current.level - 1
              : current.level;

        const dayCount = milestone.days.length || 1;
        const nextDayIndex = verdict.action === 'hold' ? (current.dayIndex + 1) % dayCount : 0;

        set({
          logs,
          progress: {
            ...state.progress,
            [program.id]: {
              level: nextLevel,
              dayIndex: nextDayIndex,
              lastChange:
                verdict.action === 'hold'
                  ? current.lastChange
                  : { action: verdict.action, level: nextLevel, date: todayIso(), reason: verdict.reason },
            },
          },
          pendingCelebration:
            verdict.action === 'hold'
              ? null
              : { programId: program.id, action: verdict.action, level: nextLevel, reason: verdict.reason },
        });

        return verdict.action;
      },

      deleteWorkout: (logId) => set((state) => ({ logs: state.logs.filter((entry) => entry.id !== logId) })),

      skipToNextDay: (programId) => {
        const state = get();
        const id = programId ?? state.activeProgramId;
        const program = getProgram(id, state.customPrograms);
        if (!program) return;
        const current = programProgress(state, id);
        const milestone = program.milestones.find((entry) => entry.level === current.level) ?? program.milestones[0];
        set({
          progress: {
            ...state.progress,
            [id]: { ...current, dayIndex: (current.dayIndex + 1) % (milestone.days.length || 1) },
          },
        });
      },

      setLevel: (programId, level) => {
        const state = get();
        const program = getProgram(programId, state.customPrograms);
        if (!program) return;
        const clamped = Math.min(Math.max(1, level), program.milestones.length);
        const current = programProgress(state, programId);
        set({
          progress: { ...state.progress, [programId]: { ...current, level: clamped, dayIndex: 0 } },
        });
      },

      addCustomProgram: (program) =>
        set((state) => ({
          customPrograms: [...state.customPrograms.filter((entry) => entry.id !== program.id), program],
          activeProgramId: program.id,
          activeSportId: program.sportId,
        })),

      removeCustomProgram: (programId) =>
        set((state) => {
          const customPrograms = state.customPrograms.filter((entry) => entry.id !== programId);
          const fallback = state.activeProgramId === programId ? BUILT_IN_PROGRAMS[0] : null;
          return {
            customPrograms,
            ...(fallback ? { activeProgramId: fallback.id, activeSportId: fallback.sportId } : {}),
          };
        }),

      clearCelebration: () => set({ pendingCelebration: null }),

      resetEverything: () =>
        set({
          settings: DEFAULT_SETTINGS,
          activeSportId: 'boxing',
          activeProgramId: BUILT_IN_PROGRAMS[0].id,
          progress: {},
          logs: [],
          restDays: [],
          customPrograms: [],
          pendingCelebration: null,
        }),
    }),
    {
      name: 'iron-coach-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ settings, activeSportId, activeProgramId, progress, logs, restDays, customPrograms }) => ({
        settings,
        activeSportId,
        activeProgramId,
        progress,
        logs,
        restDays,
        customPrograms,
      }),
      onRehydrateStorage: () => (state) => {
        useAppStore.setState({ hydrated: true });
        if (state) useAppStore.setState({ settings: { ...DEFAULT_SETTINGS, ...state.settings } });
      },
    }
  )
);
