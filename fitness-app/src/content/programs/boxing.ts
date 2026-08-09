import type { AdvanceRule, Program } from '@/domain/types';
import { entry, repSets, timeSets } from './helpers';

/**
 * Boxing base program, four milestones from "never boxed" to "competition
 * conditioning". Rounds get longer, rests get shorter, technique gets denser —
 * the same progression an amateur goes through in a gym.
 */
const advance = (qualifyingSessions: number, withinDays: number): AdvanceRule => ({
  qualifyingSessions,
  withinDays,
  minCompliance: 1,
  regressAfterFailures: 3,
});

export const BOXING_PROGRAM: Program = {
  id: 'boxing-foundation',
  sportId: 'boxing',
  name: 'Boxen — Aufbau ohne Ausrüstung',
  description:
    'Vier Meilensteine vom ersten Jab bis zur Wettkampfkondition. Läuft komplett ohne Ausrüstung; Sandsack, Seil und Punchingball werden automatisch eingebaut, sobald du sie besitzt.',
  milestones: [
    {
      level: 1,
      name: 'Fundament',
      description:
        'Stellung, Beinarbeit und die drei Grundschläge. Runden von 2 Minuten mit voller Pause — Technik vor Tempo.',
      advance: advance(6, 21),
      days: [
        {
          id: 'bx1-technik',
          title: 'Technik I — Stellung & Gerade',
          focus: 'Technik, Schultern, Rumpf',
          entries: [
            entry('box_rope_shadow', timeSets(3, 120, 45), 'Aufwärmen — locker bleiben'),
            entry('box_stance', timeSets(3, 60, 30), 'Vor, zurück, seitlich — im Spiegel kontrollieren'),
            entry('box_jab', timeSets(3, 60, 45)),
            entry('box_cross', timeSets(3, 60, 45)),
            entry('box_combo_1_2', timeSets(3, 120, 60), 'Zwei Minuten wie eine Runde'),
            entry('plank', timeSets(3, 30, 30)),
            entry('mobility_flow', timeSets(1, 180, 0), 'Abwärmen'),
          ],
        },
        {
          id: 'bx1-kondition',
          title: 'Kondition I',
          focus: 'Grundlagenausdauer, Beine',
          entries: [
            entry('box_rope_shadow', timeSets(4, 120, 45)),
            entry('box_shadow_round', timeSets(3, 120, 60)),
            entry('squat', repSets(3, 15, 45)),
            entry('mountain_climber', timeSets(3, 30, 45)),
            entry('hollow_hold', timeSets(3, 20, 40)),
            entry('mobility_flow', timeSets(1, 180, 0)),
          ],
        },
        {
          id: 'bx1-kraft',
          title: 'Kraft I — Oberkörper & Nacken',
          focus: 'Brust, Schultern, Nacken, Rumpf',
          entries: [
            entry('box_rope_shadow', timeSets(2, 120, 45)),
            entry('pushup', repSets(4, 8, 75)),
            entry('inverted_row', repSets(4, 8, 75), 'Stabiler Tisch oder Türrahmen'),
            entry('pike_pushup', repSets(3, 6, 75)),
            entry('box_neck_iso', timeSets(4, 20, 30), 'Nur leichter Druck — der Kopf bewegt sich nicht'),
            entry('side_plank', timeSets(2, 30, 30)),
          ],
        },
        { id: 'bx1-ruhe', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] },
      ],
    },
    {
      level: 2,
      name: 'Rundenhärte',
      description: 'Volle 3-Minuten-Runden mit 60 Sekunden Pause. Haken und Aufwärtshaken kommen dazu.',
      advance: advance(8, 28),
      days: [
        {
          id: 'bx2-technik',
          title: 'Technik II — Alle Schläge',
          focus: 'Technik, Rotation',
          entries: [
            entry('box_rope_shadow', timeSets(3, 180, 45)),
            entry('box_hook', timeSets(3, 90, 45)),
            entry('box_uppercut', timeSets(3, 90, 45)),
            entry('box_combo_1_2_3', timeSets(4, 180, 60), 'Runden wie im Wettkampf'),
            entry('russian_twist', repSets(3, 20, 45)),
            entry('mobility_flow', timeSets(1, 180, 0)),
          ],
        },
        {
          id: 'bx2-kondition',
          title: 'Kondition II — Intervalle',
          focus: 'Anaerobe Ausdauer',
          entries: [
            entry('box_rope_shadow', timeSets(4, 180, 45)),
            entry('box_shadow_round', timeSets(4, 180, 60)),
            entry('burpee', repSets(4, 8, 60)),
            entry('jump_squat', repSets(3, 12, 60)),
            entry('leg_raise', repSets(3, 12, 45)),
          ],
        },
        {
          id: 'bx2-kraft',
          title: 'Kraft II',
          focus: 'Schlagkraft, Zugkraft',
          entries: [
            entry('box_rope_shadow', timeSets(2, 180, 45)),
            entry('explosive_pushup', repSets(4, 6, 90)),
            entry('inverted_row', repSets(4, 10, 75)),
            entry('chair_dip', repSets(3, 10, 60)),
            entry('box_shoulder_burnout', timeSets(3, 45, 45)),
            entry('box_neck_iso', timeSets(4, 25, 30)),
          ],
        },
        {
          id: 'bx2-verteidigung',
          title: 'Verteidigung & Beinarbeit',
          focus: 'Defensive, Beine',
          entries: [
            entry('box_rope_shadow', timeSets(3, 180, 45)),
            entry('box_slip', timeSets(4, 90, 45)),
            entry('box_stance', timeSets(3, 90, 45)),
            entry('box_shadow_round', timeSets(2, 180, 60), 'Nur Verteidigung und Konter'),
            entry('calf_raise', repSets(3, 20, 40)),
          ],
        },
        { id: 'bx2-ruhe', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] },
      ],
    },
    {
      level: 3,
      name: 'Wettkampfkondition',
      description: 'Runden ohne volle Erholung, 30 Sekunden Pause. Serien werden länger und härter.',
      advance: advance(10, 28),
      days: [
        {
          id: 'bx3-runden',
          title: 'Runden-Block',
          focus: 'Wettkampfsimulation',
          entries: [
            entry('box_rope_shadow', timeSets(3, 180, 30)),
            entry('box_combo_1_2_3', timeSets(6, 180, 30), '6 Runden am Stück — Tempo halten'),
            entry('box_shoulder_burnout', timeSets(3, 60, 30)),
            entry('hollow_hold', timeSets(3, 40, 30)),
          ],
        },
        {
          id: 'bx3-power',
          title: 'Schlagkraft',
          focus: 'Explosivkraft',
          entries: [
            entry('box_rope_shadow', timeSets(2, 180, 30)),
            entry('box_bag_power', timeSets(5, 120, 45), 'Ohne Sandsack: harte Serien in die Luft plus Liegestütz'),
            entry('explosive_pushup', repSets(5, 6, 75)),
            entry('jump_squat', repSets(4, 12, 60)),
            entry('russian_twist', repSets(3, 30, 40)),
          ],
        },
        {
          id: 'bx3-kondition',
          title: 'Kondition III',
          focus: 'Laktattoleranz',
          entries: [
            entry('box_rope_shadow', timeSets(5, 180, 30)),
            entry('burpee', repSets(5, 12, 45)),
            entry('mountain_climber', timeSets(4, 45, 30)),
            entry('box_shadow_round', timeSets(3, 180, 30)),
            entry('leg_raise', repSets(3, 15, 40)),
          ],
        },
        {
          id: 'bx3-kraft',
          title: 'Kraft III',
          focus: 'Rücken, Nacken, Rumpf',
          entries: [
            entry('box_rope_shadow', timeSets(2, 180, 30)),
            entry('pull_up', repSets(4, 6, 90), 'Ohne Stange: Rudern unter dem Tisch'),
            entry('pushup', repSets(4, 20, 75)),
            entry('pike_pushup', repSets(4, 10, 75)),
            entry('box_neck_iso', timeSets(4, 30, 30)),
            entry('side_plank', timeSets(3, 45, 30)),
          ],
        },
        { id: 'bx3-ruhe', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] },
      ],
    },
    {
      level: 4,
      name: 'Elite-Block',
      description: 'Hohes Volumen, kurze Pausen, doppelte Einheiten pro Woche. Nur mit stabiler Regeneration.',
      advance: advance(12, 28),
      days: [
        {
          id: 'bx4-runden',
          title: 'Zehn Runden',
          focus: 'Wettkampf plus',
          entries: [
            entry('box_rope_shadow', timeSets(4, 180, 30)),
            entry('box_combo_1_2_3', timeSets(10, 180, 30), 'Zehn Runden — Tempo darf nicht einbrechen'),
            entry('box_shoulder_burnout', timeSets(4, 60, 30)),
          ],
        },
        {
          id: 'bx4-power',
          title: 'Maximale Schlagkraft',
          focus: 'Explosivkraft, Rotation',
          entries: [
            entry('box_bag_power', timeSets(6, 120, 40)),
            entry('explosive_pushup', repSets(6, 8, 75)),
            entry('jump_squat', repSets(5, 15, 60)),
            entry('russian_twist', repSets(4, 40, 40)),
            entry('box_neck_iso', timeSets(4, 40, 30)),
          ],
        },
        {
          id: 'bx4-kondition',
          title: 'Kondition IV',
          focus: 'Maximale Ausdauer',
          entries: [
            entry('box_rope_shadow', timeSets(6, 180, 25)),
            entry('burpee', repSets(6, 15, 40)),
            entry('mountain_climber', timeSets(5, 60, 30)),
            entry('box_shadow_round', timeSets(4, 180, 30)),
          ],
        },
        {
          id: 'bx4-kraft',
          title: 'Kraft IV',
          focus: 'Ganzkörper',
          entries: [
            entry('pull_up', repSets(5, 8, 90)),
            entry('pushup', repSets(5, 25, 75)),
            entry('chair_dip', repSets(4, 15, 60)),
            entry('inverted_row', repSets(4, 15, 75)),
            entry('hollow_hold', timeSets(4, 60, 40)),
          ],
        },
        { id: 'bx4-ruhe', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] },
      ],
    },
  ],
};
