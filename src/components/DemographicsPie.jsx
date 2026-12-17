import { Pie, PieChart, ResponsiveContainer } from 'recharts';

export const MALE_COLOR = '#6fa8a3';
export const FEMALE_COLOR = '#b5dfda';

// Brief 5.2.3 - "Demographics PIE Chart"
// Donut showing the share of males vs females, with "Total Crowd 100%" in the middle.
function DemographicsPie({ male, female }) {
  const total = male + female;
  const malePercent = total ? Math.round((male / total) * 100) : 0;
  const femalePercent = total ? 100 - malePercent : 0; // so the two always add up to 100

  // "fill" on each item gives each slice its own colour.
  const data = [
    { name: 'Males', value: male, fill: MALE_COLOR },
    { name: 'Females', value: female, fill: FEMALE_COLOR },
  ];

  return (
    <div className="chart-card">
      <h3 className="chart-title">Chart of Demographics</h3>

      <div className="donut-wrapper">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={62}
              outerRadius={85}
              paddingAngle={3}
              cornerRadius={6}
              startAngle={90}
              endAngle={-270}
              stroke="none"
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Text placed over the hole of the donut with CSS */}
        <div className="donut-center">
          <span>Total Crowd</span>
          <strong>{total ? '100%' : '0%'}</strong>
        </div>
      </div>

      <ul className="donut-legend">
        <li>
          <span className="legend-dot" style={{ background: MALE_COLOR }} />
          <strong>{malePercent}%</strong> Males
        </li>
        <li>
          <span className="legend-dot" style={{ background: FEMALE_COLOR }} />
          <strong>{femalePercent}%</strong> Females
        </li>
      </ul>
    </div>
  );
}

export default DemographicsPie;
