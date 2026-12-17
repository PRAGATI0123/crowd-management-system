// "Today / Yesterday" picker (the Figma "Today" button with a calendar icon).
// Shared by the Overview and Crowd Entries pages.
// value: 0 = Today, 1 = Yesterday
function DaySelect({ value, onChange }) {
  return (
    <div className="day-select">
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </svg>
      <select aria-label="Select day" value={value} onChange={(e) => onChange(Number(e.target.value))}>
        <option value={0}>Today</option>
        <option value={1}>Yesterday</option>
      </select>
    </div>
  );
}

export default DaySelect;
