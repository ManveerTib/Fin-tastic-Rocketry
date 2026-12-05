export interface Discipline {
  id: string;
  index: string;
  title: string;
  summary: string;
  body: string[];
  focus: string[];
}

export const DISCIPLINES: Discipline[] = [
  {
    id: 'aero',
    index: '01',
    title: 'AERODYNAMICS & STRUCTURES',
    summary: 'Shape, stability and mechanical integration.',
    body: [
      'A rocket flies straight only if its centre of pressure sits behind its centre of gravity. We study how nose shape, fin geometry and body length move those two points, and we use simulation to compare candidate designs before anything is built.',
      'Structures work covers how loads travel through body tubes, couplers and bulkheads, how materials are chosen for stiffness and mass, and how every section is joined so it can be assembled — and repaired — quickly.',
    ],
    focus: ['Aerodynamic analysis', 'External geometry', 'Material selection', 'Stability', 'Mechanical integration'],
  },
  {
    id: 'avionics',
    index: '02',
    title: 'AVIONICS & ELECTRONICS',
    summary: 'Sensors, measurement and flight data.',
    body: [
      'Avionics turn a flight into data. We are interested in barometric and inertial sensing, how measurements are sampled and logged, and how electronics are packaged so they survive boost and landing.',
      'Careful integration matters as much as the circuit: connectors, power, wiring, mounting and the ability to inspect every connection before flight.',
    ],
    focus: ['Sensors & measurement', 'Electronic integration', 'Data logging', 'Wiring & connectors'],
  },
  {
    id: 'software',
    index: '03',
    title: 'SOFTWARE & SIMULATION',
    summary: 'Simulation workflows, flight-data processing and analysis tools.',
    body: [
      'Software is a central part of this team. We build simulation workflows to compare designs, write tooling to ingest and clean flight data, and create visualizations that make a flight understandable at a glance.',
      'We treat code like hardware: reviewed, tested, versioned and documented — so the person who inherits it next season can trust it.',
    ],
    focus: ['Simulation workflows', 'Flight-data processing', 'Visualization', 'Software testing', 'Analysis tooling'],
  },
  {
    id: 'payload',
    index: '04',
    title: 'PAYLOAD & RECOVERY',
    summary: 'Protect the cargo and bring everything home.',
    body: [
      'Competition rules typically require carrying a payload and returning the rocket safely. That makes payload protection and recovery two of the most instructive engineering problems: cushioning, packing, deployment and descent control.',
      'We study how recovery systems are packed and deployed, how shock cords and tethers share loads, and how to verify a system on the ground before it ever flies.',
    ],
    focus: ['Payload protection', 'Parachute & tether design', 'Deployment reliability', 'Ground testing'],
  },
  {
    id: 'testing',
    index: '05',
    title: 'TESTING & ITERATION',
    summary: 'Evidence over assumption.',
    body: [
      'Simulation suggests a design; measurement and supervised testing confirm or correct it. Each result — good or bad — feeds the next revision.',
      'We keep a journal of what changed, why it changed and what we observed, so improvement is traceable instead of anecdotal.',
    ],
    focus: ['Simulation', 'Supervised testing', 'Measurement', 'Design revisions'],
  },
];

export const PROCESS = [
  { index: '01', title: 'DEFINE', body: 'Read the rules, set measurable goals and write down constraints before drawing anything.' },
  { index: '02', title: 'DESIGN', body: 'Sketch candidate configurations, model the geometry and choose materials and components.' },
  { index: '03', title: 'SIMULATE', body: 'Compare designs in simulation to understand stability, altitude trade-offs and sensitivities.' },
  { index: '04', title: 'INTEGRATE', body: 'Bring structure, electronics, payload and recovery together and check every interface.' },
  { index: '05', title: 'TEST', body: 'Verify subsystems on the ground, then perform supervised flight tests and record measurements.' },
  { index: '06', title: 'ITERATE', body: 'Compare results with predictions, revise the design and repeat with documented changes.' },
];

export const HOME_DISCIPLINES = [
  { index: '01', title: 'MECHANICAL & AERODYNAMIC DESIGN', body: 'Airframe geometry, fins, structures and materials — the shape and strength of the rocket.' },
  { index: '02', title: 'SOFTWARE & AVIONICS', body: 'Flight electronics, data logging and the software that turns measurements into understanding.' },
  { index: '03', title: 'SIMULATION & TESTING', body: 'Predict, measure, compare. Every revision is guided by evidence.' },
  { index: '04', title: 'OPERATIONS & SPONSORSHIP', body: 'Registration, budgets, documentation and the partnerships that make a season possible.' },
];
