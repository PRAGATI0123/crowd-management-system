// One summary metric from the Figma "Occupancy" row:
//   Title
//   Big value
//   ↗ 10% More than yesterday
//
// "change" comes from getChange(): { percent, direction: 'up' | 'down' | 'same' } or null.
function StatCard({ title, value, change, compareLabel }) {
  return (
    <div className="stat-card">
      <h3 className="stat-title">{title}</h3>
      <p className="stat-value">{value}</p>
      <ChangeLine change={change} compareLabel={compareLabel} />
    </div>
  );
}

function ChangeLine({ change, compareLabel }) {
  if (!change) {
    return <p className="stat-change">No data for {compareLabel} to compare</p>;
  }

  if (change.direction === 'same') {
    return <p className="stat-change">Same as {compareLabel}</p>;
  }

  const isUp = change.direction === 'up';
  return (
    <p className="stat-change">
      <TrendIcon up={isUp} />
      <span>
        {change.percent}% {isUp ? 'More' : 'Less'} than {compareLabel}
      </span>
    </p>
  );
}

// Small zig-zag arrow: green going up, red going down (as in Figma).
function TrendIcon({ up }) {
  return (
    <svg
      className={up ? 'trend-icon trend-up' : 'trend-icon trend-down'}
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {up ? <path d="M3 17l6-6 4 4 8-8M15 7h6v6" /> : <path d="M3 7l6 6 4-4 8 8M15 17h6v-6" />}
    </svg>
  );
}

export default StatCard;
