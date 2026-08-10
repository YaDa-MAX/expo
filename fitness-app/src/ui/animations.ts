import type { MovementAnimationId } from '@/domain/types';

export type Point = readonly [number, number];

/**
 * A stick figure pose in a 100×122 viewBox, ground at y = 114.
 *
 * The figure faces to the right (+x) for standing and boxing movements and to
 * the left for floor movements, where the head sits on the left of the frame.
 * "L" is the side nearer to the viewer — in the orthodox boxing stance that is
 * the lead side.
 */
export interface Pose {
  head: Point;
  shoulder: Point;
  hip: Point;
  elbowL: Point;
  handL: Point;
  elbowR: Point;
  handR: Point;
  kneeL: Point;
  footL: Point;
  kneeR: Point;
  footR: Point;
  /** Where the head looks: -1 hard left, 0 towards the viewer, +1 hard right. */
  gaze: number;
}

/**
 * Easing of the move *out of* a keyframe. A punch accelerates on the way out
 * (`accelerate`), lands hard (`impact`) and drifts back (`decelerate`) — giving
 * every keyframe its own curve is what separates a movement from a ping-pong.
 */
export type EaseId = 'linear' | 'accelerate' | 'decelerate' | 'smooth' | 'impact';

export interface Keyframe {
  pose: Pose;
  /** Duration of the move from this pose to the next one, in milliseconds. */
  ms: number;
  ease: EaseId;
}

/** Joint that leaves a short fading trail so the direction reads without text. */
export type TrailJoint = 'handL' | 'handR' | 'hip' | 'footL';

export interface MovementAnimation {
  /** Keyframes; the renderer interpolates between them and loops. */
  frames: Keyframe[];
  /** Shown under the figure while the animation plays. */
  caption: string;
  trail?: TrailJoint;
  /** Boxing movements draw closed fists, everything else open hands. */
  hands: 'fist' | 'open';
  /** Frame held still when the system asks for reduced motion. */
  stillFrame: number;
}

const pose = (base: Pose, overrides: Partial<Pose>): Pose => ({ ...base, ...overrides });

const f = (value: Pose, ms: number, ease: EaseId = 'smooth'): Keyframe => ({ pose: value, ms, ease });

/** Relaxed standing pose, seen from the front. */
const STAND: Pose = {
  head: [50, 18],
  shoulder: [50, 34],
  hip: [50, 64],
  elbowL: [41, 50],
  handL: [39, 66],
  elbowR: [59, 50],
  handR: [61, 66],
  kneeL: [45, 88],
  footL: [43, 114],
  kneeR: [55, 88],
  footR: [57, 114],
  gaze: 0,
};

/** Orthodox boxing guard, bladed towards the right of the frame. */
const GUARD: Pose = {
  head: [50, 20],
  shoulder: [47, 36],
  hip: [47, 64],
  elbowL: [56, 52],
  handL: [59, 34],
  elbowR: [39, 51],
  handR: [43, 33],
  kneeL: [56, 88],
  footL: [63, 114],
  kneeR: [40, 88],
  footR: [34, 114],
  gaze: 1,
};

/** Top of a push-up: head left, hands under the shoulders, body one line. */
const PLANK_TOP: Pose = {
  head: [24, 78],
  shoulder: [36, 84],
  hip: [62, 95],
  elbowL: [33, 100],
  handL: [34, 114],
  elbowR: [35, 100],
  handR: [36, 114],
  kneeL: [78, 104],
  footL: [93, 113],
  kneeR: [80, 104],
  footR: [95, 113],
  gaze: -1,
};

/** Lying on the back, knees bent — starting point of every sit-up. */
const SUPINE: Pose = {
  head: [22, 102],
  shoulder: [34, 104],
  hip: [58, 108],
  elbowL: [28, 94],
  handL: [24, 98],
  elbowR: [30, 94],
  handR: [26, 98],
  kneeL: [76, 86],
  footL: [90, 114],
  kneeR: [78, 86],
  footR: [92, 114],
  gaze: -1,
};

/** Lying face down, arms stretched forward. */
const PRONE: Pose = {
  head: [26, 104],
  shoulder: [38, 107],
  hip: [62, 111],
  elbowL: [24, 103],
  handL: [12, 100],
  elbowR: [26, 103],
  handR: [14, 100],
  kneeL: [80, 111],
  footL: [94, 108],
  kneeR: [82, 111],
  footR: [96, 108],
  gaze: -1,
};

/** Catch position on the rowing machine: shins vertical, arms long. */
const ERG_CATCH: Pose = {
  head: [34, 50],
  shoulder: [42, 62],
  hip: [58, 86],
  elbowL: [42, 74],
  handL: [28, 78],
  elbowR: [44, 74],
  handR: [30, 78],
  kneeL: [40, 68],
  footL: [22, 88],
  kneeR: [42, 68],
  footR: [24, 88],
  gaze: -1,
};

/** Hinged over at the hips, back long — starting point of every row. */
const HINGE: Pose = {
  head: [30, 40],
  shoulder: [40, 50],
  hip: [58, 66],
  elbowL: [38, 70],
  handL: [36, 90],
  elbowR: [42, 70],
  handR: [40, 90],
  kneeL: [56, 90],
  footL: [54, 114],
  kneeR: [62, 90],
  footR: [64, 114],
  gaze: -1,
};

export const ANIMATIONS: Record<MovementAnimationId, MovementAnimation> = {
  jab: {
    caption: 'Führhand gerade nach vorn, Rückweg auf derselben Linie',
    hands: 'fist',
    trail: 'handL',
    stillFrame: 0,
    frames: [
      f(GUARD, 200),
      // Coil: weight settles onto the rear leg before anything moves forward.
      f(pose(GUARD, { shoulder: [45, 36], hip: [45, 64], handL: [57, 35], head: [49, 21] }), 90, 'accelerate'),
      f(
        pose(GUARD, {
          shoulder: [50, 35],
          hip: [48, 64],
          elbowL: [61, 37],
          handL: [70, 31],
          head: [51, 20],
          kneeL: [57, 88],
        }),
        60,
        'accelerate'
      ),
      // Contact: arm long, fist turned over, lead shoulder covers the chin.
      f(
        pose(GUARD, {
          shoulder: [53, 34],
          hip: [50, 63],
          elbowL: [70, 32],
          handL: [86, 29],
          head: [52, 20],
          kneeL: [58, 87],
        }),
        80,
        'impact'
      ),
      f(pose(GUARD, { shoulder: [52, 35], hip: [49, 63], elbowL: [67, 33], handL: [82, 30], head: [52, 20] }), 70, 'decelerate'),
      f(pose(GUARD, { shoulder: [49, 36], hip: [48, 64], elbowL: [58, 41], handL: [66, 33], head: [51, 20] }), 90, 'decelerate'),
      f(GUARD, 210),
    ],
  },

  cross: {
    caption: 'Schlaghand mit Hüftdrehung, hinterer Absatz dreht mit',
    hands: 'fist',
    trail: 'handR',
    stillFrame: 0,
    frames: [
      f(GUARD, 220),
      f(pose(GUARD, { hip: [45, 64], shoulder: [45, 36], handR: [41, 34], footR: [34, 114], head: [49, 21] }), 110, 'accelerate'),
      // The hip turns first, the hand is still at the cheek.
      f(
        pose(GUARD, {
          hip: [50, 64],
          shoulder: [48, 35],
          elbowR: [47, 44],
          handR: [54, 34],
          footR: [36, 113],
          kneeR: [43, 88],
          head: [50, 20],
        }),
        70,
        'accelerate'
      ),
      f(
        pose(GUARD, {
          hip: [53, 63],
          shoulder: [53, 34],
          elbowR: [64, 35],
          handR: [76, 30],
          footR: [38, 112],
          kneeR: [46, 87],
          handL: [48, 36],
          elbowL: [46, 52],
          head: [52, 20],
        }),
        60,
        'accelerate'
      ),
      f(
        pose(GUARD, {
          hip: [55, 63],
          shoulder: [56, 33],
          elbowR: [72, 32],
          handR: [88, 29],
          footR: [39, 111],
          kneeR: [47, 86],
          handL: [48, 37],
          elbowL: [46, 53],
          head: [54, 20],
        }),
        90,
        'impact'
      ),
      f(
        pose(GUARD, {
          hip: [52, 63],
          shoulder: [52, 35],
          elbowR: [62, 36],
          handR: [72, 31],
          footR: [37, 113],
          handL: [51, 36],
          head: [52, 20],
        }),
        90,
        'decelerate'
      ),
      f(pose(GUARD, { hip: [49, 64], shoulder: [48, 36], elbowR: [45, 48], handR: [52, 34], head: [51, 20] }), 100, 'decelerate'),
      f(GUARD, 220),
    ],
  },

  hook: {
    caption: 'Ellbogen auf Schulterhöhe, Kraft aus der Rotation',
    hands: 'fist',
    trail: 'handL',
    stillFrame: 0,
    frames: [
      f(GUARD, 240),
      // Load onto the lead leg, hand stays tight.
      f(pose(GUARD, { hip: [50, 65], shoulder: [50, 37], handL: [60, 35], kneeL: [58, 89], head: [51, 21] }), 110, 'accelerate'),
      // Elbow lifts to shoulder height, the arm becomes one lever.
      f(
        pose(GUARD, {
          hip: [50, 64],
          shoulder: [50, 36],
          elbowL: [62, 41],
          handL: [63, 33],
          kneeL: [58, 88],
          head: [51, 20],
        }),
        70,
        'accelerate'
      ),
      f(
        pose(GUARD, {
          hip: [48, 63],
          shoulder: [46, 35],
          elbowL: [66, 36],
          handL: [76, 27],
          footL: [63, 113],
          kneeL: [56, 87],
          head: [50, 20],
          gaze: 0.6,
        }),
        80,
        'impact'
      ),
      f(
        pose(GUARD, {
          hip: [46, 63],
          shoulder: [43, 36],
          elbowL: [60, 37],
          handL: [72, 26],
          head: [48, 20],
          gaze: 0.4,
        }),
        90,
        'decelerate'
      ),
      f(pose(GUARD, { hip: [46, 64], shoulder: [45, 37], elbowL: [56, 45], handL: [63, 33], head: [49, 21] }), 110, 'decelerate'),
      f(GUARD, 240),
    ],
  },

  uppercut: {
    caption: 'Aus den Knien nach oben, kurzer Weg',
    hands: 'fist',
    trail: 'handR',
    stillFrame: 0,
    frames: [
      f(GUARD, 230),
      // Dip: the drive comes out of the legs, not out of the arm.
      f(
        pose(GUARD, {
          hip: [47, 69],
          shoulder: [47, 41],
          head: [50, 25],
          kneeL: [56, 92],
          kneeR: [40, 92],
          elbowR: [40, 55],
          handR: [44, 38],
        }),
        130,
        'accelerate'
      ),
      f(
        pose(GUARD, {
          hip: [49, 66],
          shoulder: [49, 38],
          head: [51, 22],
          kneeL: [57, 90],
          kneeR: [42, 90],
          elbowR: [50, 52],
          handR: [56, 38],
        }),
        70,
        'accelerate'
      ),
      f(
        pose(GUARD, {
          hip: [51, 62],
          shoulder: [52, 34],
          head: [53, 18],
          kneeL: [58, 87],
          kneeR: [44, 87],
          elbowR: [58, 46],
          handR: [64, 26],
        }),
        70,
        'impact'
      ),
      f(
        pose(GUARD, {
          hip: [51, 63],
          shoulder: [52, 35],
          head: [53, 19],
          elbowR: [56, 48],
          handR: [62, 29],
        }),
        80,
        'decelerate'
      ),
      f(pose(GUARD, { hip: [49, 65], shoulder: [49, 37], head: [51, 21], elbowR: [44, 52], handR: [47, 35] }), 110, 'decelerate'),
      f(GUARD, 230),
    ],
  },

  slip: {
    caption: 'Knie beugen, Kopf verlässt die Mittellinie',
    hands: 'fist',
    stillFrame: 0,
    frames: [
      f(GUARD, 220),
      // Out to the lead side.
      f(
        pose(GUARD, {
          head: [60, 27],
          shoulder: [54, 40],
          hip: [50, 68],
          kneeL: [58, 92],
          kneeR: [42, 92],
          handL: [62, 37],
          gaze: 0.6,
        }),
        260,
        'smooth'
      ),
      f(pose(GUARD, { head: [56, 24], shoulder: [51, 38], hip: [49, 66], kneeL: [57, 90], kneeR: [41, 90] }), 180, 'smooth'),
      f(GUARD, 200),
      // And out to the rear side.
      f(
        pose(GUARD, {
          head: [40, 27],
          shoulder: [42, 40],
          hip: [45, 68],
          kneeL: [54, 92],
          kneeR: [38, 92],
          handR: [38, 36],
          gaze: 0.2,
        }),
        260,
        'smooth'
      ),
      f(pose(GUARD, { head: [44, 24], shoulder: [44, 38], hip: [46, 66], kneeL: [55, 90], kneeR: [39, 90] }), 180, 'smooth'),
      f(GUARD, 200),
    ],
  },

  shadowbox: {
    caption: 'Beinarbeit, Serien, Verteidigung im Wechsel',
    hands: 'fist',
    trail: 'handL',
    stillFrame: 0,
    frames: [
      f(GUARD, 180),
      // Jab.
      f(pose(GUARD, { elbowL: [70, 32], handL: [86, 29], shoulder: [53, 34], hip: [50, 63], head: [52, 20] }), 110, 'impact'),
      f(pose(GUARD, { elbowL: [58, 41], handL: [66, 33], shoulder: [49, 36] }), 110, 'decelerate'),
      // Cross.
      f(
        pose(GUARD, {
          elbowR: [72, 32],
          handR: [88, 29],
          shoulder: [56, 33],
          hip: [55, 63],
          footR: [39, 111],
          handL: [48, 37],
          head: [54, 20],
        }),
        130,
        'impact'
      ),
      f(pose(GUARD, { elbowR: [46, 48], handR: [49, 34], shoulder: [48, 36], hip: [49, 64] }), 120, 'decelerate'),
      // Slip out.
      f(
        pose(GUARD, { head: [40, 27], shoulder: [42, 40], hip: [45, 68], kneeL: [54, 92], kneeR: [38, 92], gaze: 0.3 }),
        200,
        'smooth'
      ),
      // Step back into range.
      f(pose(GUARD, { footR: [30, 114], kneeR: [37, 88], hip: [45, 65], shoulder: [45, 37], head: [48, 21] }), 180, 'smooth'),
      f(pose(GUARD, { footL: [66, 114], kneeL: [58, 88], hip: [49, 64] }), 180, 'smooth'),
      f(GUARD, 180),
    ],
  },

  jump_rope: {
    caption: 'Kleine Sprünge auf den Fußballen, Handgelenke drehen',
    hands: 'open',
    trail: 'hip',
    stillFrame: 0,
    frames: [
      // Loading: knees soften, wrists at the hips.
      f(
        pose(STAND, {
          hip: [50, 66],
          kneeL: [45, 90],
          kneeR: [55, 90],
          elbowL: [37, 52],
          handL: [35, 62],
          elbowR: [63, 52],
          handR: [65, 62],
          shoulder: [50, 36],
          head: [50, 20],
        }),
        90,
        'accelerate'
      ),
      // Push-off from the ball of the foot.
      f(
        pose(STAND, {
          hip: [50, 62],
          kneeL: [45, 86],
          kneeR: [55, 86],
          footL: [43, 112],
          footR: [57, 112],
          elbowL: [37, 50],
          handL: [34, 58],
          elbowR: [63, 50],
          handR: [66, 58],
        }),
        60,
        'accelerate'
      ),
      // Airborne, feet tucked slightly.
      f(
        pose(STAND, {
          head: [50, 11],
          shoulder: [50, 27],
          hip: [50, 56],
          kneeL: [45, 79],
          kneeR: [55, 79],
          footL: [44, 101],
          footR: [56, 101],
          elbowL: [36, 44],
          handL: [33, 53],
          elbowR: [64, 44],
          handR: [67, 53],
        }),
        90,
        'decelerate'
      ),
      f(
        pose(STAND, {
          head: [50, 9],
          shoulder: [50, 25],
          hip: [50, 54],
          kneeL: [45, 77],
          kneeR: [55, 77],
          footL: [44, 99],
          footR: [56, 99],
          elbowL: [36, 43],
          handL: [34, 52],
          elbowR: [64, 43],
          handR: [66, 52],
        }),
        70,
        'smooth'
      ),
      // Coming down.
      f(
        pose(STAND, {
          head: [50, 14],
          shoulder: [50, 30],
          hip: [50, 59],
          kneeL: [45, 83],
          kneeR: [55, 83],
          footL: [43, 108],
          footR: [57, 108],
          elbowL: [37, 48],
          handL: [35, 57],
          elbowR: [63, 48],
          handR: [65, 57],
        }),
        80,
        'accelerate'
      ),
      // Landing, ankles absorb.
      f(
        pose(STAND, {
          hip: [50, 67],
          kneeL: [45, 91],
          kneeR: [55, 91],
          shoulder: [50, 37],
          head: [50, 21],
          elbowL: [37, 53],
          handL: [36, 63],
          elbowR: [63, 53],
          handR: [64, 63],
        }),
        70,
        'decelerate'
      ),
      f(
        pose(STAND, {
          hip: [50, 65],
          kneeL: [45, 89],
          kneeR: [55, 89],
          elbowL: [37, 52],
          handL: [35, 61],
          elbowR: [63, 52],
          handR: [65, 61],
        }),
        70,
        'smooth'
      ),
    ],
  },

  burpee: {
    caption: 'Stütz, Liegestütz, aufstehen, springen',
    hands: 'open',
    trail: 'hip',
    stillFrame: 0,
    frames: [
      f(STAND, 200),
      // Hands to the floor.
      f(
        pose(STAND, {
          head: [40, 52],
          shoulder: [42, 66],
          hip: [56, 86],
          elbowL: [38, 92],
          handL: [36, 114],
          elbowR: [40, 92],
          handR: [38, 114],
          kneeL: [58, 100],
          kneeR: [60, 100],
          footL: [58, 114],
          footR: [60, 114],
          gaze: -0.6,
        }),
        200,
        'accelerate'
      ),
      // Feet shoot back into the plank.
      f(PLANK_TOP, 180, 'accelerate'),
      // Chest to the floor.
      f(
        pose(PLANK_TOP, {
          head: [24, 96],
          shoulder: [36, 100],
          hip: [62, 102],
          elbowL: [26, 108],
          elbowR: [28, 108],
          kneeL: [78, 106],
          kneeR: [80, 106],
        }),
        220,
        'decelerate'
      ),
      // Press back up.
      f(PLANK_TOP, 200, 'accelerate'),
      // Feet jump back in.
      f(
        pose(STAND, {
          head: [40, 52],
          shoulder: [42, 66],
          hip: [56, 86],
          elbowL: [38, 92],
          handL: [36, 114],
          elbowR: [40, 92],
          handR: [38, 114],
          kneeL: [58, 100],
          kneeR: [60, 100],
          footL: [58, 114],
          footR: [60, 114],
          gaze: -0.6,
        }),
        180,
        'accelerate'
      ),
      // Stand up.
      f(pose(STAND, { hip: [50, 68], shoulder: [50, 38], head: [50, 22], kneeL: [45, 92], kneeR: [55, 92] }), 150, 'accelerate'),
      // Jump with the arms overhead.
      f(
        pose(STAND, {
          head: [50, 7],
          shoulder: [50, 23],
          hip: [50, 53],
          elbowL: [40, 13],
          handL: [37, 1],
          elbowR: [60, 13],
          handR: [63, 1],
          kneeL: [46, 76],
          kneeR: [54, 76],
          footL: [45, 97],
          footR: [55, 97],
        }),
        180,
        'impact'
      ),
      // Land soft.
      f(
        pose(STAND, {
          hip: [50, 70],
          shoulder: [50, 40],
          head: [50, 24],
          kneeL: [44, 93],
          kneeR: [56, 93],
          elbowL: [40, 54],
          handL: [38, 68],
          elbowR: [60, 54],
          handR: [62, 68],
        }),
        180,
        'decelerate'
      ),
    ],
  },

  pushup: {
    caption: 'Körper bleibt ein Brett, Ellbogen ca. 45°',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(PLANK_TOP, 260),
      f(
        pose(PLANK_TOP, {
          head: [24, 84],
          shoulder: [36, 90],
          hip: [62, 99],
          elbowL: [30, 104],
          elbowR: [32, 104],
          kneeL: [78, 106],
          kneeR: [80, 106],
        }),
        200,
        'accelerate'
      ),
      // Bottom: chest a fist above the floor.
      f(
        pose(PLANK_TOP, {
          head: [24, 96],
          shoulder: [36, 101],
          hip: [62, 105],
          elbowL: [25, 109],
          elbowR: [27, 109],
          kneeL: [78, 109],
          kneeR: [80, 109],
        }),
        160,
        'decelerate'
      ),
      f(
        pose(PLANK_TOP, {
          head: [24, 97],
          shoulder: [36, 102],
          hip: [62, 106],
          elbowL: [25, 110],
          elbowR: [27, 110],
          kneeL: [78, 110],
          kneeR: [80, 110],
        }),
        140,
        'accelerate'
      ),
      f(
        pose(PLANK_TOP, {
          head: [24, 88],
          shoulder: [36, 93],
          hip: [62, 101],
          elbowL: [29, 105],
          elbowR: [31, 105],
          kneeL: [78, 107],
          kneeR: [80, 107],
        }),
        180,
        'accelerate'
      ),
      f(PLANK_TOP, 220, 'decelerate'),
    ],
  },

  squat: {
    caption: 'Hüfte zurück, Knie folgen den Fußspitzen',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(
        pose(STAND, { elbowL: [40, 42], handL: [46, 32], elbowR: [60, 42], handR: [54, 32] }),
        280
      ),
      // Hips travel back first.
      f(
        pose(STAND, {
          head: [49, 24],
          shoulder: [49, 40],
          hip: [53, 70],
          elbowL: [39, 48],
          handL: [45, 38],
          elbowR: [59, 48],
          handR: [53, 38],
          kneeL: [44, 90],
          kneeR: [56, 90],
          gaze: -0.2,
        }),
        220,
        'accelerate'
      ),
      f(
        pose(STAND, {
          head: [48, 34],
          shoulder: [48, 50],
          hip: [55, 78],
          elbowL: [38, 54],
          handL: [43, 42],
          elbowR: [58, 54],
          handR: [53, 42],
          kneeL: [42, 94],
          kneeR: [58, 94],
          gaze: -0.3,
        }),
        180,
        'accelerate'
      ),
      // Bottom: thighs below parallel.
      f(
        pose(STAND, {
          head: [47, 44],
          shoulder: [47, 60],
          hip: [56, 86],
          elbowL: [37, 60],
          handL: [41, 46],
          elbowR: [57, 60],
          handR: [53, 46],
          kneeL: [40, 97],
          kneeR: [60, 97],
          gaze: -0.4,
        }),
        200,
        'decelerate'
      ),
      f(
        pose(STAND, {
          head: [47, 45],
          shoulder: [47, 61],
          hip: [56, 87],
          elbowL: [37, 61],
          handL: [41, 47],
          elbowR: [57, 61],
          handR: [53, 47],
          kneeL: [40, 98],
          kneeR: [60, 98],
          gaze: -0.4,
        }),
        140,
        'accelerate'
      ),
      f(
        pose(STAND, {
          head: [48, 32],
          shoulder: [48, 48],
          hip: [54, 76],
          elbowL: [38, 52],
          handL: [43, 40],
          elbowR: [58, 52],
          handR: [53, 40],
          kneeL: [43, 93],
          kneeR: [57, 93],
          gaze: -0.2,
        }),
        200,
        'accelerate'
      ),
      f(pose(STAND, { elbowL: [40, 42], handL: [46, 32], elbowR: [60, 42], handR: [54, 32] }), 220, 'decelerate'),
    ],
  },

  lunge: {
    caption: 'Großer Schritt, hinteres Knie fast zum Boden',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(pose(STAND, { elbowL: [40, 48], handL: [42, 62], elbowR: [60, 48], handR: [58, 62] }), 260),
      // Step out.
      f(
        pose(STAND, {
          hip: [50, 66],
          shoulder: [50, 36],
          head: [50, 20],
          kneeL: [36, 84],
          footL: [30, 110],
          kneeR: [60, 90],
          footR: [64, 114],
          elbowL: [40, 50],
          handL: [40, 64],
          elbowR: [60, 50],
          handR: [60, 64],
        }),
        200,
        'accelerate'
      ),
      // Down into the lunge.
      f(
        pose(STAND, {
          hip: [50, 74],
          shoulder: [50, 44],
          head: [50, 28],
          kneeL: [32, 92],
          footL: [28, 114],
          kneeR: [66, 94],
          footR: [74, 114],
          elbowL: [39, 58],
          handL: [37, 72],
          elbowR: [61, 58],
          handR: [63, 72],
        }),
        200,
        'accelerate'
      ),
      // Bottom: rear knee just above the floor.
      f(
        pose(STAND, {
          hip: [50, 80],
          shoulder: [50, 50],
          head: [50, 34],
          kneeL: [30, 96],
          footL: [26, 114],
          kneeR: [70, 108],
          footR: [80, 114],
          elbowL: [39, 64],
          handL: [37, 78],
          elbowR: [61, 64],
          handR: [63, 78],
        }),
        200,
        'decelerate'
      ),
      f(
        pose(STAND, {
          hip: [50, 81],
          shoulder: [50, 51],
          head: [50, 35],
          kneeL: [30, 97],
          footL: [26, 114],
          kneeR: [70, 109],
          footR: [80, 114],
          elbowL: [39, 65],
          handL: [37, 79],
          elbowR: [61, 65],
          handR: [63, 79],
        }),
        140,
        'accelerate'
      ),
      // Drive back up out of the front heel.
      f(
        pose(STAND, {
          hip: [50, 70],
          shoulder: [50, 40],
          head: [50, 24],
          kneeL: [34, 88],
          footL: [30, 112],
          kneeR: [64, 94],
          footR: [70, 114],
          elbowL: [40, 54],
          handL: [38, 68],
          elbowR: [60, 54],
          handR: [62, 68],
        }),
        200,
        'accelerate'
      ),
      f(
        pose(STAND, {
          hip: [50, 65],
          shoulder: [50, 35],
          kneeL: [44, 88],
          footL: [40, 114],
          kneeR: [56, 88],
          footR: [60, 114],
          elbowL: [40, 49],
          handL: [41, 63],
          elbowR: [60, 49],
          handR: [59, 63],
        }),
        180,
        'decelerate'
      ),
      f(pose(STAND, { elbowL: [40, 48], handL: [42, 62], elbowR: [60, 48], handR: [58, 62] }), 200),
    ],
  },

  plank: {
    caption: 'Gerade Linie von Kopf bis Ferse, ruhig weiteratmen',
    hands: 'open',
    stillFrame: 0,
    frames: [
      // A hold is not a freeze: the ribcage rises and falls, the line stays.
      f(
        pose(PLANK_TOP, {
          elbowL: [40, 104],
          handL: [52, 114],
          elbowR: [42, 104],
          handR: [54, 114],
          shoulder: [38, 88],
          head: [26, 82],
        }),
        900
      ),
      f(
        pose(PLANK_TOP, {
          elbowL: [40, 104],
          handL: [52, 114],
          elbowR: [42, 104],
          handR: [54, 114],
          shoulder: [38, 87],
          head: [26, 81],
          hip: [62, 94],
        }),
        700
      ),
      f(
        pose(PLANK_TOP, {
          elbowL: [40, 105],
          handL: [52, 114],
          elbowR: [42, 105],
          handR: [54, 114],
          shoulder: [38, 89],
          head: [26, 83],
          hip: [62, 96],
        }),
        900
      ),
      f(
        pose(PLANK_TOP, {
          elbowL: [40, 105],
          handL: [52, 114],
          elbowR: [42, 105],
          handR: [54, 114],
          shoulder: [38, 88],
          head: [26, 82],
          hip: [62, 95],
        }),
        700
      ),
      f(
        pose(PLANK_TOP, {
          elbowL: [40, 104],
          handL: [52, 114],
          elbowR: [42, 104],
          handR: [54, 114],
          shoulder: [38, 87],
          head: [26, 81],
          hip: [62, 94],
          kneeL: [78, 103],
          kneeR: [80, 103],
        }),
        800
      ),
      f(
        pose(PLANK_TOP, {
          elbowL: [40, 104],
          handL: [52, 114],
          elbowR: [42, 104],
          handR: [54, 114],
          shoulder: [38, 88],
          head: [26, 82],
        }),
        700
      ),
    ],
  },

  hollow: {
    caption: 'Unterer Rücken bleibt am Boden, Beine tief',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(
        pose(SUPINE, {
          head: [26, 90],
          shoulder: [38, 96],
          hip: [62, 106],
          elbowL: [26, 82],
          handL: [14, 78],
          elbowR: [28, 82],
          handR: [16, 78],
          kneeL: [80, 100],
          footL: [96, 94],
          kneeR: [82, 100],
          footR: [98, 94],
        }),
        800
      ),
      f(
        pose(SUPINE, {
          head: [26, 88],
          shoulder: [38, 94],
          hip: [62, 105],
          elbowL: [26, 80],
          handL: [14, 75],
          elbowR: [28, 80],
          handR: [16, 75],
          kneeL: [80, 99],
          footL: [96, 91],
          kneeR: [82, 99],
          footR: [98, 91],
        }),
        600
      ),
      f(
        pose(SUPINE, {
          head: [26, 87],
          shoulder: [38, 93],
          hip: [62, 105],
          elbowL: [26, 79],
          handL: [14, 73],
          elbowR: [28, 79],
          handR: [16, 73],
          kneeL: [80, 98],
          footL: [96, 89],
          kneeR: [82, 98],
          footR: [98, 89],
        }),
        700
      ),
      f(
        pose(SUPINE, {
          head: [26, 89],
          shoulder: [38, 95],
          hip: [62, 106],
          elbowL: [26, 81],
          handL: [14, 77],
          elbowR: [28, 81],
          handR: [16, 77],
          kneeL: [80, 100],
          footL: [96, 93],
          kneeR: [82, 100],
          footR: [98, 93],
        }),
        600
      ),
      f(
        pose(SUPINE, {
          head: [26, 91],
          shoulder: [38, 97],
          hip: [62, 107],
          elbowL: [26, 83],
          handL: [14, 80],
          elbowR: [28, 83],
          handR: [16, 80],
          kneeL: [80, 101],
          footL: [96, 96],
          kneeR: [82, 101],
          footR: [98, 96],
        }),
        700
      ),
      f(
        pose(SUPINE, {
          head: [26, 90],
          shoulder: [38, 96],
          hip: [62, 106],
          elbowL: [26, 82],
          handL: [14, 78],
          elbowR: [28, 82],
          handR: [16, 78],
          kneeL: [80, 100],
          footL: [96, 94],
          kneeR: [82, 100],
          footR: [98, 94],
        }),
        600
      ),
    ],
  },

  situp: {
    caption: 'Wirbel für Wirbel aufrollen, ohne Schwung',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(SUPINE, 300),
      // Chin tucks, shoulder blades leave the floor.
      f(
        pose(SUPINE, {
          head: [26, 96],
          shoulder: [36, 100],
          elbowL: [32, 90],
          handL: [28, 93],
          elbowR: [34, 90],
          handR: [30, 93],
        }),
        220,
        'accelerate'
      ),
      f(
        pose(SUPINE, {
          head: [38, 82],
          shoulder: [42, 94],
          elbowL: [38, 82],
          handL: [36, 82],
          elbowR: [40, 82],
          handR: [38, 82],
        }),
        200,
        'accelerate'
      ),
      // Top: chest towards the knees.
      f(
        pose(SUPINE, {
          head: [52, 62],
          shoulder: [50, 78],
          elbowL: [44, 68],
          handL: [48, 60],
          elbowR: [46, 68],
          handR: [50, 60],
          gaze: 0.4,
        }),
        200,
        'decelerate'
      ),
      f(
        pose(SUPINE, {
          head: [50, 66],
          shoulder: [49, 81],
          elbowL: [43, 71],
          handL: [47, 63],
          elbowR: [45, 71],
          handR: [49, 63],
          gaze: 0.2,
        }),
        180,
        'accelerate'
      ),
      f(
        pose(SUPINE, {
          head: [34, 88],
          shoulder: [40, 97],
          elbowL: [36, 86],
          handL: [32, 88],
          elbowR: [38, 86],
          handR: [34, 88],
        }),
        220,
        'decelerate'
      ),
      f(SUPINE, 260, 'decelerate'),
    ],
  },

  row_hinge: {
    caption: 'Hüfte zurück, Rücken lang, Zug zur Hüfte',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(HINGE, 280),
      // Shoulder blades first, then the elbows.
      f(pose(HINGE, { shoulder: [40, 49], elbowL: [42, 68], handL: [38, 86], elbowR: [46, 68], handR: [42, 86] }), 180, 'accelerate'),
      f(pose(HINGE, { elbowL: [48, 62], handL: [44, 78], elbowR: [52, 62], handR: [48, 78] }), 160, 'accelerate'),
      // Top: hands at the hip, elbows past the ribs.
      f(pose(HINGE, { elbowL: [56, 56], handL: [50, 70], elbowR: [60, 56], handR: [54, 70], shoulder: [40, 48] }), 180, 'decelerate'),
      f(pose(HINGE, { elbowL: [56, 57], handL: [50, 71], elbowR: [60, 57], handR: [54, 71], shoulder: [40, 49] }), 140, 'accelerate'),
      f(pose(HINGE, { elbowL: [46, 64], handL: [42, 80], elbowR: [50, 64], handR: [46, 80] }), 200, 'accelerate'),
      f(HINGE, 260, 'decelerate'),
    ],
  },

  inverted_row: {
    caption: 'Körper gerade, Schulterblätter zuerst',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(
        {
          head: [70, 82],
          shoulder: [58, 82],
          hip: [30, 88],
          elbowL: [64, 62],
          handL: [70, 44],
          elbowR: [66, 62],
          handR: [72, 44],
          kneeL: [16, 92],
          footL: [6, 112],
          kneeR: [18, 92],
          footR: [8, 112],
          gaze: 1,
        },
        280
      ),
      f(
        {
          head: [70, 78],
          shoulder: [58, 78],
          hip: [30, 86],
          elbowL: [64, 60],
          handL: [70, 44],
          elbowR: [66, 60],
          handR: [72, 44],
          kneeL: [16, 91],
          footL: [6, 112],
          kneeR: [18, 91],
          footR: [8, 112],
          gaze: 1,
        },
        180,
        'accelerate'
      ),
      f(
        {
          head: [70, 70],
          shoulder: [58, 71],
          hip: [30, 82],
          elbowL: [63, 56],
          handL: [70, 44],
          elbowR: [65, 56],
          handR: [72, 44],
          kneeL: [16, 89],
          footL: [6, 112],
          kneeR: [18, 89],
          footR: [8, 112],
          gaze: 1,
        },
        160,
        'accelerate'
      ),
      // Top: chest to the bar.
      f(
        {
          head: [70, 60],
          shoulder: [58, 62],
          hip: [30, 77],
          elbowL: [61, 50],
          handL: [70, 44],
          elbowR: [63, 50],
          handR: [72, 44],
          kneeL: [16, 87],
          footL: [6, 112],
          kneeR: [18, 87],
          footR: [8, 112],
          gaze: 1,
        },
        180,
        'decelerate'
      ),
      f(
        {
          head: [70, 62],
          shoulder: [58, 64],
          hip: [30, 78],
          elbowL: [61, 51],
          handL: [70, 44],
          elbowR: [63, 51],
          handR: [72, 44],
          kneeL: [16, 87],
          footL: [6, 112],
          kneeR: [18, 87],
          footR: [8, 112],
          gaze: 1,
        },
        140,
        'accelerate'
      ),
      f(
        {
          head: [70, 74],
          shoulder: [58, 75],
          hip: [30, 84],
          elbowL: [63, 58],
          handL: [70, 44],
          elbowR: [65, 58],
          handR: [72, 44],
          kneeL: [16, 90],
          footL: [6, 112],
          kneeR: [18, 90],
          footR: [8, 112],
          gaze: 1,
        },
        200,
        'accelerate'
      ),
      f(
        {
          head: [70, 82],
          shoulder: [58, 82],
          hip: [30, 88],
          elbowL: [64, 62],
          handL: [70, 44],
          elbowR: [66, 62],
          handR: [72, 44],
          kneeL: [16, 92],
          footL: [6, 112],
          kneeR: [18, 92],
          footR: [8, 112],
          gaze: 1,
        },
        260,
        'decelerate'
      ),
    ],
  },

  superman: {
    caption: 'Brust bleibt oben, Arme eng an den Körper ziehen',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(PRONE, 300),
      // Chest and thighs leave the floor.
      f(
        pose(PRONE, {
          head: [25, 96],
          shoulder: [37, 100],
          elbowL: [23, 95],
          handL: [11, 91],
          elbowR: [25, 95],
          handR: [13, 91],
          kneeL: [80, 108],
          footL: [94, 100],
          kneeR: [82, 108],
          footR: [96, 100],
        }),
        260,
        'accelerate'
      ),
      f(
        pose(PRONE, {
          head: [25, 90],
          shoulder: [37, 95],
          elbowL: [28, 88],
          handL: [18, 86],
          elbowR: [30, 88],
          handR: [20, 86],
          kneeL: [80, 106],
          footL: [94, 94],
          kneeR: [82, 106],
          footR: [96, 94],
        }),
        200,
        'accelerate'
      ),
      // Elbows pulled to the ribs.
      f(
        pose(PRONE, {
          head: [25, 86],
          shoulder: [37, 92],
          elbowL: [42, 84],
          handL: [52, 92],
          elbowR: [44, 84],
          handR: [54, 92],
          kneeL: [80, 104],
          footL: [94, 88],
          kneeR: [82, 104],
          footR: [96, 88],
        }),
        220,
        'decelerate'
      ),
      f(
        pose(PRONE, {
          head: [25, 87],
          shoulder: [37, 93],
          elbowL: [42, 85],
          handL: [52, 93],
          elbowR: [44, 85],
          handR: [54, 93],
          kneeL: [80, 105],
          footL: [94, 89],
          kneeR: [82, 105],
          footR: [96, 89],
        }),
        160,
        'accelerate'
      ),
      f(
        pose(PRONE, {
          head: [25, 95],
          shoulder: [37, 99],
          elbowL: [26, 94],
          handL: [15, 90],
          elbowR: [28, 94],
          handR: [17, 90],
          kneeL: [80, 108],
          footL: [94, 98],
          kneeR: [82, 108],
          footR: [96, 98],
        }),
        240,
        'accelerate'
      ),
      f(PRONE, 280, 'decelerate'),
    ],
  },

  erg_row: {
    caption: 'Beine – Rumpf – Arme, Rückweg genau umgekehrt',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(ERG_CATCH, 160),
      // Drive: legs only, the back angle does not change yet.
      f(
        pose(ERG_CATCH, {
          head: [40, 48],
          shoulder: [48, 60],
          hip: [62, 86],
          kneeL: [42, 76],
          kneeR: [44, 76],
          elbowL: [48, 74],
          handL: [34, 76],
          elbowR: [50, 74],
          handR: [36, 76],
        }),
        150,
        'accelerate'
      ),
      // Body swings open.
      f(
        pose(ERG_CATCH, {
          head: [54, 44],
          shoulder: [58, 58],
          hip: [66, 86],
          kneeL: [46, 82],
          kneeR: [48, 82],
          elbowL: [54, 68],
          handL: [42, 72],
          elbowR: [56, 68],
          handR: [44, 72],
        }),
        140,
        'accelerate'
      ),
      // Finish: handle to the lower ribs.
      f(
        pose(ERG_CATCH, {
          head: [64, 46],
          shoulder: [66, 60],
          hip: [70, 86],
          kneeL: [48, 84],
          kneeR: [50, 84],
          elbowL: [78, 66],
          handL: [62, 68],
          elbowR: [80, 66],
          handR: [64, 68],
        }),
        130,
        'impact'
      ),
      // Arms away first.
      f(
        pose(ERG_CATCH, {
          head: [64, 46],
          shoulder: [66, 60],
          hip: [70, 86],
          kneeL: [48, 84],
          kneeR: [50, 84],
          elbowL: [70, 68],
          handL: [54, 72],
          elbowR: [72, 68],
          handR: [56, 72],
        }),
        160,
        'decelerate'
      ),
      // Then the body.
      f(
        pose(ERG_CATCH, {
          head: [52, 46],
          shoulder: [56, 60],
          hip: [66, 86],
          kneeL: [46, 82],
          kneeR: [48, 82],
          elbowL: [56, 70],
          handL: [44, 74],
          elbowR: [58, 70],
          handR: [46, 74],
        }),
        170,
        'smooth'
      ),
      // Slide back to the catch.
      f(
        pose(ERG_CATCH, {
          head: [42, 48],
          shoulder: [48, 61],
          hip: [62, 86],
          kneeL: [42, 74],
          kneeR: [44, 74],
          elbowL: [46, 72],
          handL: [34, 76],
          elbowR: [48, 72],
          handR: [36, 76],
        }),
        190,
        'smooth'
      ),
      f(ERG_CATCH, 170, 'decelerate'),
    ],
  },

  run: {
    caption: 'Aufrecht, Schrittfrequenz hoch, Schultern locker',
    hands: 'open',
    trail: 'hip',
    stillFrame: 0,
    frames: [
      // Left foot strikes.
      f(
        pose(STAND, {
          head: [51, 16],
          shoulder: [50, 32],
          hip: [49, 62],
          elbowL: [40, 46],
          handL: [48, 36],
          elbowR: [60, 46],
          handR: [56, 58],
          kneeL: [42, 82],
          footL: [36, 106],
          kneeR: [60, 84],
          footR: [68, 110],
          gaze: 1,
        }),
        110,
        'linear'
      ),
      // Mid-stance over the left foot.
      f(
        pose(STAND, {
          head: [51, 18],
          shoulder: [50, 34],
          hip: [49, 64],
          elbowL: [41, 48],
          handL: [46, 42],
          elbowR: [59, 48],
          handR: [55, 56],
          kneeL: [46, 86],
          footL: [44, 114],
          kneeR: [58, 80],
          footR: [64, 100],
          gaze: 1,
        }),
        110,
        'linear'
      ),
      // Toe-off, hips rise.
      f(
        pose(STAND, {
          head: [51, 14],
          shoulder: [50, 30],
          hip: [49, 60],
          elbowL: [42, 44],
          handL: [44, 50],
          elbowR: [58, 44],
          handR: [54, 44],
          kneeL: [52, 84],
          footL: [58, 108],
          kneeR: [48, 74],
          footR: [42, 92],
          gaze: 1,
        }),
        100,
        'linear'
      ),
      // Flight.
      f(
        pose(STAND, {
          head: [51, 12],
          shoulder: [50, 28],
          hip: [49, 58],
          elbowL: [40, 44],
          handL: [42, 56],
          elbowR: [60, 44],
          handR: [58, 38],
          kneeL: [58, 78],
          footL: [66, 98],
          kneeR: [42, 76],
          footR: [36, 96],
          gaze: 1,
        }),
        100,
        'linear'
      ),
      // Right foot strikes.
      f(
        pose(STAND, {
          head: [51, 16],
          shoulder: [50, 32],
          hip: [49, 62],
          elbowL: [40, 46],
          handL: [46, 58],
          elbowR: [60, 46],
          handR: [56, 36],
          kneeL: [60, 84],
          footL: [68, 110],
          kneeR: [42, 82],
          footR: [36, 106],
          gaze: 1,
        }),
        110,
        'linear'
      ),
      // Mid-stance over the right foot.
      f(
        pose(STAND, {
          head: [51, 18],
          shoulder: [50, 34],
          hip: [49, 64],
          elbowL: [41, 48],
          handL: [45, 56],
          elbowR: [59, 48],
          handR: [55, 42],
          kneeL: [58, 80],
          footL: [64, 100],
          kneeR: [46, 86],
          footR: [44, 114],
          gaze: 1,
        }),
        110,
        'linear'
      ),
      // Toe-off on the right.
      f(
        pose(STAND, {
          head: [51, 14],
          shoulder: [50, 30],
          hip: [49, 60],
          elbowL: [42, 44],
          handL: [44, 44],
          elbowR: [58, 44],
          handR: [54, 50],
          kneeL: [48, 74],
          footL: [42, 92],
          kneeR: [52, 84],
          footR: [58, 108],
          gaze: 1,
        }),
        100,
        'linear'
      ),
      // Flight again, mirrored arms.
      f(
        pose(STAND, {
          head: [51, 12],
          shoulder: [50, 28],
          hip: [49, 58],
          elbowL: [40, 44],
          handL: [42, 38],
          elbowR: [60, 44],
          handR: [58, 56],
          kneeL: [42, 76],
          footL: [36, 96],
          kneeR: [58, 78],
          footR: [66, 98],
          gaze: 1,
        }),
        100,
        'linear'
      ),
    ],
  },

  sprint: {
    caption: 'Kniehub hoch, Bodenkontakt kurz, Vollgas',
    hands: 'fist',
    trail: 'hip',
    stillFrame: 0,
    frames: [
      f(
        pose(STAND, {
          head: [55, 13],
          shoulder: [51, 29],
          hip: [46, 59],
          elbowL: [36, 42],
          handL: [48, 24],
          elbowR: [60, 44],
          handR: [54, 62],
          kneeL: [60, 60],
          footL: [68, 76],
          kneeR: [34, 84],
          footR: [24, 106],
          gaze: 1,
        }),
        85,
        'linear'
      ),
      f(
        pose(STAND, {
          head: [55, 14],
          shoulder: [51, 30],
          hip: [46, 60],
          elbowL: [37, 43],
          handL: [46, 32],
          elbowR: [60, 45],
          handR: [54, 58],
          kneeL: [56, 70],
          footL: [58, 92],
          kneeR: [38, 86],
          footR: [32, 112],
          gaze: 1,
        }),
        80,
        'linear'
      ),
      f(
        pose(STAND, {
          head: [55, 12],
          shoulder: [51, 28],
          hip: [46, 58],
          elbowL: [38, 44],
          handL: [44, 44],
          elbowR: [59, 44],
          handR: [54, 46],
          kneeL: [48, 78],
          footL: [46, 100],
          kneeR: [44, 74],
          footR: [40, 96],
          gaze: 1,
        }),
        75,
        'linear'
      ),
      f(
        pose(STAND, {
          head: [55, 13],
          shoulder: [51, 29],
          hip: [46, 59],
          elbowL: [36, 44],
          handL: [42, 60],
          elbowR: [60, 42],
          handR: [56, 26],
          kneeL: [34, 84],
          footL: [24, 106],
          kneeR: [60, 60],
          footR: [68, 76],
          gaze: 1,
        }),
        85,
        'linear'
      ),
      f(
        pose(STAND, {
          head: [55, 14],
          shoulder: [51, 30],
          hip: [46, 60],
          elbowL: [37, 45],
          handL: [42, 56],
          elbowR: [60, 43],
          handR: [56, 32],
          kneeL: [38, 86],
          footL: [32, 112],
          kneeR: [56, 70],
          footR: [58, 92],
          gaze: 1,
        }),
        80,
        'linear'
      ),
      f(
        pose(STAND, {
          head: [55, 12],
          shoulder: [51, 28],
          hip: [46, 58],
          elbowL: [38, 44],
          handL: [44, 46],
          elbowR: [59, 44],
          handR: [54, 44],
          kneeL: [44, 74],
          footL: [40, 96],
          kneeR: [48, 78],
          footR: [46, 100],
          gaze: 1,
        }),
        75,
        'linear'
      ),
    ],
  },

  high_knees: {
    caption: 'Knie auf Hüfthöhe, Fußballen zuerst',
    hands: 'open',
    trail: 'hip',
    stillFrame: 0,
    frames: [
      f(
        pose(STAND, {
          elbowL: [38, 48],
          handL: [44, 36],
          elbowR: [62, 48],
          handR: [58, 60],
          kneeL: [45, 62],
          footL: [47, 78],
          kneeR: [56, 88],
          footR: [57, 112],
        }),
        100,
        'linear'
      ),
      f(
        pose(STAND, {
          hip: [50, 62],
          elbowL: [38, 47],
          handL: [44, 42],
          elbowR: [62, 47],
          handR: [58, 56],
          kneeL: [45, 72],
          footL: [46, 90],
          kneeR: [56, 86],
          footR: [57, 110],
        }),
        90,
        'linear'
      ),
      f(
        pose(STAND, {
          hip: [50, 64],
          elbowL: [39, 48],
          handL: [43, 50],
          elbowR: [61, 48],
          handR: [57, 48],
          kneeL: [46, 84],
          footL: [45, 108],
          kneeR: [55, 78],
          footR: [56, 96],
        }),
        90,
        'linear'
      ),
      f(
        pose(STAND, {
          elbowL: [38, 48],
          handL: [42, 60],
          elbowR: [62, 48],
          handR: [56, 36],
          kneeL: [44, 88],
          footL: [43, 112],
          kneeR: [55, 62],
          footR: [57, 78],
        }),
        100,
        'linear'
      ),
      f(
        pose(STAND, {
          hip: [50, 62],
          elbowL: [38, 47],
          handL: [42, 56],
          elbowR: [62, 47],
          handR: [56, 42],
          kneeL: [44, 86],
          footL: [43, 110],
          kneeR: [55, 72],
          footR: [56, 90],
        }),
        90,
        'linear'
      ),
      f(
        pose(STAND, {
          hip: [50, 64],
          elbowL: [39, 48],
          handL: [43, 48],
          elbowR: [61, 48],
          handR: [57, 50],
          kneeL: [45, 78],
          footL: [44, 96],
          kneeR: [56, 84],
          footR: [57, 108],
        }),
        90,
        'linear'
      ),
    ],
  },

  mountain_climber: {
    caption: 'Hüfte tief, Knie schnell abwechselnd zur Brust',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(
        pose(PLANK_TOP, {
          hip: [62, 92],
          kneeL: [48, 96],
          footL: [58, 110],
          kneeR: [80, 102],
          footR: [95, 113],
        }),
        110,
        'accelerate'
      ),
      f(
        pose(PLANK_TOP, {
          hip: [62, 92],
          kneeL: [56, 98],
          footL: [68, 112],
          kneeR: [78, 102],
          footR: [92, 113],
        }),
        90,
        'linear'
      ),
      f(
        pose(PLANK_TOP, {
          hip: [62, 93],
          kneeL: [66, 100],
          footL: [80, 113],
          kneeR: [72, 100],
          footR: [84, 112],
        }),
        90,
        'linear'
      ),
      f(
        pose(PLANK_TOP, {
          hip: [62, 92],
          kneeL: [80, 102],
          footL: [95, 113],
          kneeR: [48, 96],
          footR: [58, 110],
        }),
        110,
        'accelerate'
      ),
      f(
        pose(PLANK_TOP, {
          hip: [62, 92],
          kneeL: [78, 102],
          footL: [92, 113],
          kneeR: [56, 98],
          footR: [68, 112],
        }),
        90,
        'linear'
      ),
      f(
        pose(PLANK_TOP, {
          hip: [62, 93],
          kneeL: [72, 100],
          footL: [84, 112],
          kneeR: [66, 100],
          footR: [80, 113],
        }),
        90,
        'linear'
      ),
    ],
  },

  stretch: {
    caption: 'Ruhig atmen, nie in den Schmerz gehen',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(pose(STAND, { elbowL: [37, 34], handL: [33, 18], elbowR: [63, 34], handR: [67, 18] }), 800),
      // Side bend towards the lead side.
      f(
        pose(STAND, {
          head: [44, 22],
          shoulder: [46, 38],
          hip: [51, 65],
          elbowL: [34, 32],
          handL: [27, 20],
          elbowR: [61, 40],
          handR: [66, 30],
          gaze: -0.4,
        }),
        900
      ),
      f(pose(STAND, { elbowL: [37, 34], handL: [33, 18], elbowR: [63, 34], handR: [67, 18] }), 700),
      // And the other side.
      f(
        pose(STAND, {
          head: [56, 22],
          shoulder: [54, 38],
          hip: [49, 65],
          elbowL: [39, 40],
          handL: [34, 30],
          elbowR: [66, 32],
          handR: [73, 20],
          gaze: 0.4,
        }),
        900
      ),
      f(pose(STAND, { elbowL: [37, 34], handL: [33, 18], elbowR: [63, 34], handR: [67, 18] }), 700),
      // Fold forward, spine long.
      f(
        pose(STAND,
        {
          head: [50, 52],
          shoulder: [50, 60],
          hip: [52, 74],
          elbowL: [42, 78],
          handL: [42, 98],
          elbowR: [58, 78],
          handR: [58, 98],
          kneeL: [45, 92],
          kneeR: [55, 92],
          gaze: -0.8,
        }),
        1000
      ),
      f(pose(STAND, { elbowL: [37, 34], handL: [33, 18], elbowR: [63, 34], handR: [67, 18] }), 800),
    ],
  },

  generic: {
    caption: 'Bewegung sauber und kontrolliert ausführen',
    hands: 'open',
    stillFrame: 0,
    frames: [
      f(STAND, 500),
      f(pose(STAND, { shoulder: [50, 35], hip: [50, 65], kneeL: [45, 89], kneeR: [55, 89], head: [50, 19] }), 400),
      f(pose(STAND, { shoulder: [50, 37], hip: [50, 67], kneeL: [44, 91], kneeR: [56, 91], head: [50, 21] }), 400),
      f(pose(STAND, { shoulder: [50, 38], hip: [50, 68], kneeL: [44, 92], kneeR: [56, 92], head: [50, 22] }), 400),
      f(pose(STAND, { shoulder: [50, 36], hip: [50, 66], kneeL: [45, 90], kneeR: [55, 90], head: [50, 20] }), 400),
      f(STAND, 500),
    ],
  },
};

export function getAnimation(id: MovementAnimationId): MovementAnimation {
  return ANIMATIONS[id] ?? ANIMATIONS.generic;
}

/** Length of one full loop in milliseconds. */
export function cycleMs(animation: MovementAnimation): number {
  return animation.frames.reduce((sum, frame) => sum + frame.ms, 0);
}

/**
 * Pose at `elapsed` milliseconds into the loop.
 *
 * Self-contained on purpose: it is used as a Reanimated worklet on the UI thread
 * *and* from plain Jest tests, so it must not reach for anything outside its own
 * arguments.
 */
export function samplePose(animation: MovementAnimation, elapsed: number): Pose {
  'worklet';
  const frames = animation.frames;
  const count = frames.length;
  if (count === 0) return STAND;
  if (count === 1) return frames[0].pose;

  let total = 0;
  for (let i = 0; i < count; i += 1) total += frames[i].ms;
  if (total <= 0) return frames[0].pose;

  let cursor = elapsed % total;
  if (cursor < 0) cursor += total;

  let index = 0;
  while (index < count - 1 && cursor >= frames[index].ms) {
    cursor -= frames[index].ms;
    index += 1;
  }

  const current = frames[index];
  const next = frames[(index + 1) % count];
  const raw = current.ms > 0 ? Math.min(1, Math.max(0, cursor / current.ms)) : 1;

  let t = raw;
  const ease = current.ease;
  if (ease === 'accelerate') t = raw * raw;
  else if (ease === 'decelerate') t = 1 - (1 - raw) * (1 - raw);
  else if (ease === 'smooth') t = raw * raw * (3 - 2 * raw);
  else if (ease === 'impact') t = 1 - (1 - raw) * (1 - raw) * (1 - raw);

  const a = current.pose;
  const b = next.pose;
  const mix = (from: number, to: number) => from + (to - from) * t;
  const point = (from: Point, to: Point): Point => [mix(from[0], to[0]), mix(from[1], to[1])];

  return {
    head: point(a.head, b.head),
    shoulder: point(a.shoulder, b.shoulder),
    hip: point(a.hip, b.hip),
    elbowL: point(a.elbowL, b.elbowL),
    handL: point(a.handL, b.handL),
    elbowR: point(a.elbowR, b.elbowR),
    handR: point(a.handR, b.handR),
    kneeL: point(a.kneeL, b.kneeL),
    footL: point(a.footL, b.footL),
    kneeR: point(a.kneeR, b.kneeR),
    footR: point(a.footR, b.footR),
    gaze: mix(a.gaze, b.gaze),
  };
}
