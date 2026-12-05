import type { FlightRecord } from '../../data/flights';
import { FLIGHTS } from '../../data/flights';
import { formatDate } from '../../utils/blog';

/** Reusable altitude-vs-time chart. Renders only when real `series` data is supplied. */
export function AltitudeChart({ series, title = 'Altitude vs. time' }: { series: { t: number; altitudeFt: number }[]; title?: string }) {
  if (series.length < 2) return null;
  const W = 640;
  const H = 260;
  const m = { l: 52, r: 16, t: 16, b: 36 };
  const tMax = Math.max(...series.map((p) => p.t));
  const aMax = Math.max(...series.map((p) => p.altitudeFt)) * 1.1 || 1;
  const x = (t: number) => m.l + (t / tMax) * (W - m.l - m.r);
  const y = (a: number) => H - m.b - (a / aMax) * (H - m.t - m.b);
  const pts = series.map((p) => `${x(p.t).toFixed(1)},${y(p.altitudeFt).toFixed(1)}`).join(' ');
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * aMax);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * tMax);
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. Peak ${Math.round(Math.max(...series.map((p) => p.altitudeFt)))} feet.`}>
        {yTicks.map((a) => (
          <g key={a}>
            <line x1={m.l} x2={W - m.r} y1={y(a)} y2={y(a)} className="chart__grid" />
            <text x={m.l - 8} y={y(a) + 3} textAnchor="end" className="chart__t">{Math.round(a)}</text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={t} x={x(t)} y={H - 14} textAnchor="middle" className="chart__t">{t.toFixed(1)}s</text>
        ))}
        <polyline points={pts} fill="none" className="chart__line" />
        <text x={m.l} y={10} className="chart__t">ALTITUDE (FT)</text>
      </svg>
      <figcaption className="eyebrow">{title}</figcaption>
    </figure>
  );
}

export function FlightTable({ flights }: { flights: FlightRecord[] }) {
  return (
    <div className="table-wrap">
      <table className="flights">
        <caption className="sr-only">Verified flight records</caption>
        <thead>
          <tr>
            {['FLIGHT', 'DATE', 'ALTITUDE (FT)', 'DURATION (S)', 'QUALIFICATION', 'NOTES'].map((h) => (
              <th key={h} scope="col">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {flights.map((f) => (
            <tr key={f.id}>
              <th scope="row">{f.id}</th>
              <td>{formatDate(f.date)}</td>
              <td>{f.altitudeFt ?? '—'}</td>
              <td>{f.durationS ?? '—'}</td>
              <td>{(f.qualification ?? 'pending').toUpperCase()}</td>
              <td>{f.notes ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const FIELDS = ['Flight identifier', 'Date', 'Measured altitude', 'Flight duration', 'Qualification status', 'Flight notes'];

export function FlightDataSection({ flights = FLIGHTS }: { flights?: FlightRecord[] }) {
  if (flights.length === 0) {
    return (
      <div className="flightdata">
        <p className="flightdata__msg">Flight data will be published following testing.</p>
        <p className="muted">No flights have been recorded or verified yet, so this interface intentionally shows no chart and no numbers.</p>
        <ul className="flightdata__fields" role="list" aria-label="Fields that will be published">
          {FIELDS.map((f, i) => (
            <li key={f}>
              <span className="flightdata__n">{String(i + 1).padStart(2, '0')}</span>
              <span>{f}</span>
              <span className="flightdata__v">AWAITING VERIFIED DATA</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="flightdata">
      <FlightTable flights={flights} />
      <div className="flightdata__charts">
        {flights.filter((f) => f.series && f.series.length > 1).map((f) => (
          <AltitudeChart key={f.id} series={f.series!} title={`${f.id} · altitude vs. time`} />
        ))}
      </div>
    </div>
  );
}
