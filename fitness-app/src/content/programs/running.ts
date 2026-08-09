import type { Program } from '@/domain/types';
import { distanceSets, entry, repSets, timeSets } from './helpers';

/**
 * Running and sprinting. Endurance first, top speed second — sprints only enter
 * the plan once the tendons and calves have carried some base volume.
 */
export const RUNNING_PROGRAM: Program = {
  id: 'running-base',
  sportId: 'running',
  name: 'Laufen & Sprint',
  description:
    'Drei Meilensteine von der Grundlage bis zum Sprint. Braucht nichts außer Schuhen; ein Laufband wird genutzt, wenn du eins hast.',
  milestones: [
    {
      level: 1,
      name: 'Grundlage',
      description: 'Ruhige Dauerläufe, Lauf-ABC und Sprunggelenkarbeit gegen Verletzungen.',
      advance: { qualifyingSessions: 6, withinDays: 21, minCompliance: 1, regressAfterFailures: 3 },
      days: [
        {
          id: 'rn1-dauerlauf',
          title: 'Ruhiger Dauerlauf',
          focus: 'Grundlagenausdauer',
          entries: [
            entry('mobility_flow', timeSets(1, 180, 30)),
            entry('run_easy', distanceSets(1, 3000, 0), 'Tempo so, dass Sprechen möglich bleibt'),
            entry('run_ankle_drills', timeSets(3, 45, 45)),
          ],
        },
        {
          id: 'rn1-technik',
          title: 'Lauftechnik',
          focus: 'Technik, Waden',
          entries: [
            entry('run_high_knees', timeSets(4, 30, 45)),
            entry('run_strides', repSets(4, 1, 90), 'Je 60–80 m steigern'),
            entry('calf_raise', repSets(3, 20, 45)),
            entry('glute_bridge', repSets(3, 15, 45)),
          ],
        },
        { id: 'rn1-ruhe', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] },
      ],
    },
    {
      level: 2,
      name: 'Tempo',
      description: 'Tempoläufe und längere Dauerläufe, erste Bergsprints.',
      advance: { qualifyingSessions: 8, withinDays: 28, minCompliance: 1, regressAfterFailures: 3 },
      days: [
        {
          id: 'rn2-tempo',
          title: 'Tempolauf',
          focus: 'Schwellenausdauer',
          entries: [
            entry('mobility_flow', timeSets(1, 180, 30)),
            entry('run_tempo', timeSets(4, 300, 120)),
            entry('run_ankle_drills', timeSets(3, 60, 45)),
          ],
        },
        {
          id: 'rn2-berg',
          title: 'Bergsprints',
          focus: 'Kraftausdauer',
          entries: [
            entry('run_high_knees', timeSets(3, 30, 45)),
            entry('run_hill_sprint', timeSets(8, 15, 90), 'Locker zurücktraben ist die Pause'),
            entry('glute_bridge', repSets(3, 20, 45)),
            entry('hollow_hold', timeSets(3, 40, 40)),
          ],
        },
        {
          id: 'rn2-lang',
          title: 'Langer Lauf',
          focus: 'Grundlagenausdauer',
          entries: [entry('run_easy', distanceSets(1, 8000, 0)), entry('mobility_flow', timeSets(1, 240, 0))],
        },
        { id: 'rn2-ruhe', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] },
      ],
    },
    {
      level: 3,
      name: 'Sprint',
      description: 'Maximale Geschwindigkeit mit voller Erholung zwischen den Läufen.',
      advance: { qualifyingSessions: 10, withinDays: 28, minCompliance: 1, regressAfterFailures: 3 },
      days: [
        {
          id: 'rn3-sprint',
          title: 'Sprint-Einheit',
          focus: 'Maximalgeschwindigkeit',
          entries: [
            entry('mobility_flow', timeSets(1, 240, 30)),
            entry('run_high_knees', timeSets(3, 30, 45)),
            entry('run_strides', repSets(3, 1, 90)),
            entry('run_sprint', distanceSets(6, 60, 180), 'Volle Erholung — sonst ist es kein Sprint'),
          ],
        },
        {
          id: 'rn3-kraft',
          title: 'Sprintkraft',
          focus: 'Beine, Rumpf',
          entries: [
            entry('run_hill_sprint', timeSets(10, 15, 90)),
            entry('jump_squat', repSets(4, 12, 75)),
            entry('lunge', repSets(3, 20, 60)),
            entry('calf_raise', repSets(4, 25, 45)),
          ],
        },
        {
          id: 'rn3-tempo',
          title: 'Tempowechsel',
          focus: 'Schwelle',
          entries: [
            entry('run_tempo', timeSets(5, 240, 90)),
            entry('run_ankle_drills', timeSets(3, 60, 45)),
          ],
        },
        { id: 'rn3-ruhe', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] },
      ],
    },
  ],
};
