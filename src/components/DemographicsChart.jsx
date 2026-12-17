import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FEMALE_COLOR, MALE_COLOR } from './DemographicsPie.jsx';

// Brief 5.2.2 - "Demographics timeline chart (Male vs Female over time)"
// data: [{ time: "13:00", male: 64, female: 50.3 }, ...]
function DemographicsChart({ data }) {
  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3 className="chart-title">Demographics Analysis</h3>
        <span className="chart-legend">
          <span className="legend-dot" style={{ background: MALE_COLOR }} /> Male
          <span className="legend-dot" style={{ background: FEMALE_COLOR }} /> Female
        </span>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
          <defs>
            <linearGradient id="maleFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={MALE_COLOR} stopOpacity={0.25} />
              <stop offset="100%" stopColor={MALE_COLOR} stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="4 4" stroke="#e5e7eb" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 12, fill: '#6b7280' }}
            label={{ value: 'Time', position: 'insideBottom', offset: -12, fontSize: 12 }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#6b7280' }}
            label={{ value: 'Count', angle: -90, position: 'insideLeft', offset: 15, fontSize: 12 }}
          />
          <Tooltip formatter={(value, name) => [Math.round(value), name === 'male' ? 'Male' : 'Female']} />

          <Area type="monotone" dataKey="male" stroke={MALE_COLOR} strokeWidth={2} fill="url(#maleFill)" />
          <Area type="monotone" dataKey="female" stroke={FEMALE_COLOR} strokeWidth={2} fill="none" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default DemographicsChart;
