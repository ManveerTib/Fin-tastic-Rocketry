/**
 * ROCKET MANIFEST — single source of truth for the model's *component metadata*.
 *
 * Nothing in here imports three.js. The cinematic homepage, the engineering viewer and the
 * subsystem UI all read from this file, and the GLB loader maps CAD nodes onto it by `id`.
 * That is what keeps the animation system independent of any particular geometry:
 * replace the geometry, keep (or edit) this manifest, and everything else keeps working.
 *
 * Coordinate conventions (see docs/MODEL_REPLACEMENT.md):
 *  - Units are normalised and illustrative: airframe outer radius = 1.0.
 *  - Rocket long axis is +Y, nose tip toward +Y. Y = 0 is the assembly origin.
 *  - Radial directions live in the X/Z plane.
 *  - Every part is authored in its ASSEMBLED position; explosion offsets are added on top.
 */

export type SubsystemId =
  | 'nose'
  | 'payload'
  | 'avionics'
  | 'recovery'
  | 'airframe'
  | 'stabilization'
  | 'motor';

export type Vec3 = readonly [number, number, number];

/**
 * - `shell`    exterior skin that turns transparent in x-ray mode (airframe tubes, nose shell)
 * - `internal` stays opaque; revealed when shells fade
 * - `exterior` always opaque exterior hardware (fins)
 */
export type PartRole = 'shell' | 'internal' | 'exterior';

export interface PartSpec {
  /** Stable identifier; CAD nodes must be named `PART_<id>` (see MODEL_REPLACEMENT.md). */
  id: string;
  label: string;
  subsystem: SubsystemId;
  role: PartRole;
  /** Offset from the assembled position at full explosion (normalised units). */
  explodeOffset: Vec3;
  /** Euler XYZ rotation (radians) applied at full explosion — gives parts individual orientation. */
  explodeRotate?: Vec3;
  /** [start, end] of this part's motion within the global 0..1 explode range (sequenced separation). */
  window: readonly [number, number];
}

export interface SubsystemSpec {
  id: SubsystemId;
  index: string; // "01"
  label: string; // "NOSE CONE"
  short: string;
  description: string;
}

export const SUBSYSTEMS: readonly SubsystemSpec[] = [
  {
    id: 'nose',
    index: '01',
    label: 'NOSE CONE',
    short: 'Nose cone',
    description:
      'A smooth ogive shaped to keep drag low. It slips onto a shoulder that seats inside the payload section and is released as one piece.',
  },
  {
    id: 'payload',
    index: '02',
    label: 'PAYLOAD',
    short: 'Payload',
    description:
      'The payload bay holds an illustrative payload capsule in a padded cradle. Its job is to protect the cargo through boost, descent and landing.',
  },
  {
    id: 'avionics',
    index: '03',
    label: 'AVIONICS',
    short: 'Avionics',
    description:
      'A sled carries a flight computer, sensors and a battery. Altitude and motion data are logged so the team can compare flights against simulation.',
  },
  {
    id: 'recovery',
    index: '04',
    label: 'RECOVERY',
    short: 'Recovery',
    description:
      'A packed parachute, shock cord and protector bring the rocket down gently. Reliable deployment depends on packing, tethers and timing.',
  },
  {
    id: 'airframe',
    index: '05',
    label: 'AIRFRAME',
    short: 'Airframe',
    description:
      'Body tubes, couplers and bulkheads carry loads between sections. Coupler joints keep the stack straight, and rail buttons guide the launch.',
  },
  {
    id: 'stabilization',
    index: '06',
    label: 'STABILIZATION',
    short: 'Stabilization',
    description:
      'Four swept fins keep the centre of pressure behind the centre of gravity. Their shape and placement set how the rocket flies straight.',
  },
  {
    id: 'motor',
    index: '07',
    label: 'MOTOR ASSEMBLY',
    short: 'Motor',
    description:
      'A commercial motor sits in a centred mount tube, held by an aft retainer. Shown as an exterior representation only — no propulsion data is implied.',
  },
] as const;

export const SUBSYSTEM_BY_ID: Record<SubsystemId, SubsystemSpec> = Object.fromEntries(
  SUBSYSTEMS.map((s) => [s.id, s]),
) as Record<SubsystemId, SubsystemSpec>;

/**
 * Explosion design: the stack separates along the axis (+Y toward the nose) *and* internal
 * assemblies lift out in a spiral of radial directions so the result reads as a layered
 * engineering exploded view rather than a vertical stack of cylinders.
 */
export const PARTS: readonly PartSpec[] = [
  // ── Nose ──
  { id: 'nose-shell', label: 'Nose cone shell', subsystem: 'nose', role: 'shell', explodeOffset: [0, 9.5, 0], window: [0.0, 0.42] },
  { id: 'nose-shoulder', label: 'Nose shoulder & bulkhead', subsystem: 'nose', role: 'internal', explodeOffset: [0, 6.0, 1.8], explodeRotate: [0.0, 0.0, 0.0], window: [0.06, 0.5] },

  // ── Payload ──
  { id: 'payload-tube', label: 'Payload bay tube', subsystem: 'payload', role: 'shell', explodeOffset: [0, 4.6, 0], window: [0.1, 0.55] },
  { id: 'payload-cradle', label: 'Payload cradle', subsystem: 'payload', role: 'internal', explodeOffset: [2.2, 4.2, 2.2], explodeRotate: [0, 0.5, 0], window: [0.16, 0.62] },
  { id: 'payload-capsule', label: 'Illustrative payload capsule', subsystem: 'payload', role: 'internal', explodeOffset: [3.8, 5.4, 3.8], explodeRotate: [0.35, 0.8, 0.5], window: [0.2, 0.68] },

  // ── Airframe couplers ──
  { id: 'coupler', label: 'Coupler & bulkheads', subsystem: 'airframe', role: 'internal', explodeOffset: [0, 1.4, -3.2], explodeRotate: [0, -0.4, 0], window: [0.2, 0.66] },

  // ── Avionics ──
  { id: 'avionics-tube', label: 'Avionics bay tube', subsystem: 'avionics', role: 'shell', explodeOffset: [0, 0.8, 0], window: [0.2, 0.6] },
  { id: 'av-sled', label: 'Avionics sled', subsystem: 'avionics', role: 'internal', explodeOffset: [-2.4, 0.4, 3.2], explodeRotate: [0, 0.4, 0.0], window: [0.28, 0.76] },
  { id: 'av-pcb', label: 'Flight computer PCB', subsystem: 'avionics', role: 'internal', explodeOffset: [-4.2, 0.0, 5.6], explodeRotate: [0.0, 0.9, 0.0], window: [0.32, 0.8] },
  { id: 'av-sensors', label: 'Sensor module', subsystem: 'avionics', role: 'internal', explodeOffset: [-0.6, -0.2, 5.2], explodeRotate: [0.3, -0.6, 0.0], window: [0.34, 0.82] },
  { id: 'av-battery', label: 'Battery & tray', subsystem: 'avionics', role: 'internal', explodeOffset: [-5.0, -0.2, 1.4], explodeRotate: [0, 0.2, 0.25], window: [0.3, 0.8] },

  // ── Recovery ──
  { id: 'recovery-tube', label: 'Recovery bay tube', subsystem: 'recovery', role: 'shell', explodeOffset: [0, -2.4, 0], window: [0.2, 0.62] },
  { id: 'recovery-chute', label: 'Parachute (packed)', subsystem: 'recovery', role: 'internal', explodeOffset: [3.4, -3.0, -3.2], explodeRotate: [0.0, 0.7, 0.35], window: [0.3, 0.78] },
  { id: 'recovery-cord', label: 'Shock cord & protector', subsystem: 'recovery', role: 'internal', explodeOffset: [-1.6, -4.0, -4.4], explodeRotate: [0, -0.6, 0.0], window: [0.32, 0.8] },

  // ── Airframe lower ──
  { id: 'lower-tube', label: 'Lower airframe tube', subsystem: 'airframe', role: 'shell', explodeOffset: [0, -6.0, 0], window: [0.3, 0.74] },

  // ── Motor assembly ──
  { id: 'motor-mount', label: 'Motor mount & centering rings', subsystem: 'motor', role: 'internal', explodeOffset: [0, -8.0, 0], explodeRotate: [0, 0.3, 0], window: [0.38, 0.86] },
  { id: 'motor-casing', label: 'Motor (exterior representation)', subsystem: 'motor', role: 'internal', explodeOffset: [0, -12.0, 0], explodeRotate: [0, 0.0, 0], window: [0.46, 0.92] },
  { id: 'motor-retainer', label: 'Aft motor retainer', subsystem: 'motor', role: 'internal', explodeOffset: [0, -15.0, 0], explodeRotate: [0, 1.2, 0], window: [0.52, 0.98] },

  // ── Fins (4× radial; diagonal axial drift) ──
  { id: 'fin-0', label: 'Fin 1', subsystem: 'stabilization', role: 'exterior', explodeOffset: [5.4, -6.0, 0], explodeRotate: [0, 0, -0.18], window: [0.4, 0.9] },
  { id: 'fin-1', label: 'Fin 2', subsystem: 'stabilization', role: 'exterior', explodeOffset: [0, -6.4, 5.4], explodeRotate: [0.18, 0, 0], window: [0.42, 0.92] },
  { id: 'fin-2', label: 'Fin 3', subsystem: 'stabilization', role: 'exterior', explodeOffset: [-5.4, -6.0, 0], explodeRotate: [0, 0, 0.18], window: [0.44, 0.94] },
  { id: 'fin-3', label: 'Fin 4', subsystem: 'stabilization', role: 'exterior', explodeOffset: [0, -6.4, -5.4], explodeRotate: [-0.18, 0, 0], window: [0.46, 0.96] },
] as const;

export const PART_BY_ID: Record<string, PartSpec> = Object.fromEntries(PARTS.map((p) => [p.id, p]));

export const MODEL_REVISION = {
  annotation: 'FIN-TASTIC / CONCEPT ASSEMBLY / REV 00',
  disclaimer: 'Illustrative concept assembly. Final competition design in development.',
  file: 'fin-tastic-concept-rev00.glb',
} as const;

/** Node-name convention used by the GLB loader. */
export const PART_NODE_PREFIX = 'PART_';
