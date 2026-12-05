/**
 * FLIGHT DATA — add verified flights here (see docs/CONTENT_GUIDE.md → "Add flight data").
 * Leave the array empty until real, verified measurements exist: the site then shows
 * "Flight data will be published following testing." and renders no chart.
 */
export interface FlightRecord {
  id: string; // e.g. 'FT-001'
  date: string; // ISO date
  altitudeFt?: number;
  durationS?: number;
  qualification?: 'pending' | 'qualified' | 'not-qualified';
  notes?: string;
  /** Optional time series for the chart components: seconds + feet. */
  series?: { t: number; altitudeFt: number }[];
}

export const FLIGHTS: FlightRecord[] = [];
