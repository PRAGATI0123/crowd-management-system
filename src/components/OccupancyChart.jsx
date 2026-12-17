import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const LINE_COLOR = '#5ba8a0';

// Brief 5.2.2 - "Occupancy timeline chart"
// data:     [{ time: "13:00", occupancy: 114.4 }, ...]  (one point per hour)
// liveTime: the hour to mark with the red "LIVE" line (only when viewing today)
function OccupancyChart({ data, liveTime }) {
  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3 className="chart-title">Overall Occupancy</h3>
        <span className="chart-legend">
          <span className="legend-dot" style={{ background: LINE_COLOR }} /> Occupancy
        </span>
      </div>

      {/* ResponsiveContainer makes the chart fill its parent's width */}
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
          {/* Soft teal fill fading downwards, like the Figma chart */}
          <defs>
            <linearGradient id="occupancyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={LINE_COLOR} stopOpacity={0.25} />
              <stop offset="100%" stopColor={LINE_COLOR} stopOpacity={0.02} />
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
          <Tooltip formatter={(value) => [Math.round(value), 'Occupancy']} />

          <Area
            type="monotone"
            dataKey="occupancy"
            stroke={LINE_COLOR}
            strokeWidth={2}
            fill="url(#occupancyFill)"
          />

          {liveTime && (
            <ReferenceLine
              x={liveTime}
              stroke="#dc2626"
              strokeDasharray="3 3"
              label={{ value: 'LIVE', position: 'top', fill: '#dc2626', fontSize: 11, fontWeight: 600 }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default OccupancyChart;
