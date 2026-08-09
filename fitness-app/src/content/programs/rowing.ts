import type { Program } from '@/domain/types';
import { distanceSets, entry, repSets, timeSets } from './helpers';

/**
 * Rowing. Without an ergometer the same chain is trained dry — hinge, pull, leg
 * drive — so the switch to a real erg later costs no fitness, only technique
 * time.
 */
export const ROWING_PROGRAM: Program = {
  id: 'rowing-base',
  sportId: 'rowing',
  name: 'Rudern — Zugkraft & Ausdauer',
  description:
    'Drei Meilensteine. Ohne Ergometer läuft alles als Trockenrudern mit Zug- und Beinstoßarbeit; mit Ergometer schaltet die App automatisch auf Meter und Intervalle um.',
  milestones: [
    {
      level: 1,
      name: 'Zugmuster',
      description: 'Bewegungsablauf lernen: Beine, Rumpf, Arme — und wieder zurück.',
      advance: { qualifyingSessions: 6, withinDays: 21, minCompliance: 1, regressAfterFailures: 3 },
      days: [
        {
          id: 'rw1-technik',
          title: 'Technik & Zug',
          focus: 'Rücken, Beine',
          entries: [
            entry('mobility_flow', timeSets(1, 180, 30)),
            entry('row_catch_hold', timeSets(3, 30, 45), 'Auslage sauber halten'),
            entry('row_dryland_circuit', timeSets(4, 120, 60)),
            entry('inverted_row', repSets(3, 10, 60)),
            entry('hip_hinge', repSets(3, 12, 45)),
          ],
        },
        {
          id: 'rw1-ausdauer',
          title: 'Grundlagenausdauer',
          focus: 'Ausdauer, Beine',
          entries: [
            entry('row_erg_steady', distanceSets(2, 2000, 180), 'Ohne Ergo: Trockenrudern in Intervallen'),
            entry('row_leg_drive', repSets(3, 15, 60)),
            entry('superman_row', repSets(3, 12, 45)),
            entry('plank', timeSets(3, 40, 30)),
          ],
        },
        { id: 'rw1-ruhe', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] },
      ],
    },
    {
      level: 2,
      name: 'Kraftausdauer',
      description: 'Längere Blöcke, mehr Zugvolumen, erste harte Intervalle.',
      advance: { qualifyingSessions: 8, withinDays: 28, minCompliance: 1, regressAfterFailures: 3 },
      days: [
        {
          id: 'rw2-intervalle',
          title: 'Intervalle',
          focus: 'Anaerobe Ausdauer',
          entries: [
            entry('row_erg_intervals', timeSets(6, 60, 60), 'Ohne Ergo: Trockenrudern maximal schnell'),
            entry('row_leg_drive', repSets(4, 20, 60)),
            entry('row_band_pull', repSets(4, 12, 60)),
            entry('hollow_hold', timeSets(3, 40, 40)),
          ],
        },
        {
          id: 'rw2-volumen',
          title: 'Zugvolumen',
          focus: 'Rücken, Arme',
          entries: [
            entry('row_dryland_circuit', timeSets(5, 180, 60)),
            entry('inverted_row', repSets(4, 12, 75)),
            entry('superman_row', repSets(4, 15, 45)),
            entry('hip_hinge', repSets(4, 15, 45)),
            entry('side_plank', timeSets(2, 45, 30)),
          ],
        },
        {
          id: 'rw2-lang',
          title: 'Lange Einheit',
          focus: 'Grundlagenausdauer',
          entries: [
            entry('row_erg_steady', distanceSets(1, 6000, 0)),
            entry('mobility_flow', timeSets(1, 240, 0)),
          ],
        },
        { id: 'rw2-ruhe', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] },
      ],
    },
    {
      level: 3,
      name: 'Renntempo',
      description: '2000-m-Tempo, harte Intervalle und hohes Zugvolumen.',
      advance: { qualifyingSessions: 10, withinDays: 28, minCompliance: 1, regressAfterFailures: 3 },
      days: [
        {
          id: 'rw3-renntempo',
          title: 'Renntempo 2000 m',
          focus: 'Wettkampf',
          entries: [
            entry('row_erg_intervals', timeSets(8, 90, 45)),
            entry('row_leg_drive', repSets(5, 20, 60)),
            entry('row_catch_hold', timeSets(4, 45, 45)),
          ],
        },
        {
          id: 'rw3-kraft',
          title: 'Zugkraft',
          focus: 'Rücken, Griffkraft',
          entries: [
            entry('pull_up', repSets(5, 6, 90)),
            entry('row_band_pull', repSets(5, 15, 60)),
            entry('superman_row', repSets(4, 20, 45)),
            entry('hip_hinge', repSets(4, 20, 45)),
          ],
        },
        {
          id: 'rw3-lang',
          title: 'Lange Einheit',
          focus: 'Grundlagenausdauer',
          entries: [
            entry('row_erg_steady', distanceSets(1, 10000, 0)),
            entry('mobility_flow', timeSets(1, 240, 0)),
          ],
        },
        { id: 'rw3-ruhe', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] },
      ],
    },
  ],
};
