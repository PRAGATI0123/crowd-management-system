import { useEffect, useState } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { getDemographics, getDwell, getFootfall, getOccupancy } from '../api/analyticsApi.js';
import { getErrorMessage } from '../api/client.js';
import { getTimeRanges } from '../utils/time.js';
import { formatDwell, formatNumber, getChange, getHourLabel } from '../utils/format.js';
import StatCard from '../components/StatCard.jsx';
import OccupancyChart from '../components/OccupancyChart.jsx';
import DemographicsPie from '../components/DemographicsPie.jsx';
import DemographicsChart from '../components/DemographicsChart.jsx';
import DaySelect from '../components/DaySelect.jsx';

// Brief 5.2 - Overview Dashboard
//   5.2.1 Summary:     Live Occupancy, Today's Footfall, Average Dwell Time (+ vs yesterday)
//   5.2.2 Time series: Occupancy timeline, Demographics timeline (Male vs Female)
//   5.2.3 APIs:        /footfall, /dwell, /occupancy, /demographics
function OverviewPage() {
  const { selectedSite } = useSite();
  const siteId = selectedSite?.siteId;
  const timeZone = selectedSite?.timezone;

  // Real-time count for this site from the "live_occupancy" socket event.
  const { liveOccupancy, isConnected } = useSocket();
  const liveCount = siteId ? liveOccupancy[siteId]?.count : undefined;

  const [daysAgo, setDaysAgo] = useState(0); // 0 = Today, 1 = Yesterday
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0); // bumped by the "Try again" button

  // Load everything again whenever the site, the day, or "Try again" changes.
  useEffect(() => {
    if (!siteId) return; // sites are still loading in the header

    let ignore = false;

    async function loadDashboard() {
      setIsLoading(true);
      setError('');
      const { current, previous } = getTimeRanges(timeZone, daysAgo);

      try {
        // Promise.all sends all 7 requests at the same time and waits for all of them.
        const [footfall, prevFootfall, dwell, prevDwell, occupancy, prevOccupancy, demographics] =
          await Promise.all([
            getFootfall(siteId, current.fromUtc, current.toUtc),
            getFootfall(siteId, previous.fromUtc, previous.toUtc),
            getDwell(siteId, current.fromUtc, current.toUtc),
            getDwell(siteId, previous.fromUtc, previous.toUtc),
            getOccupancy(siteId, current.fromUtc, current.toUtc),
            getOccupancy(siteId, previous.fromUtc, previous.toUtc),
            getDemographics(siteId, current.fromUtc, current.toUtc),
          ]);

        if (ignore) return;
        setData({ footfall, prevFootfall, dwell, prevDwell, occupancy, prevOccupancy, demographics });
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    loadDashboard();
    return () => {
      ignore = true;
    };
  }, [siteId, timeZone, daysAgo, reloadCount]);

  const isToday = daysAgo === 0;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Overview</h1>
        <DaySelect value={daysAgo} onChange={setDaysAgo} />
      </div>

      {error && (
        <div className="error-box" role="alert">
          <span>Could not load the dashboard: {error}</span>
          <button type="button" className="btn-secondary" onClick={() => setReloadCount((c) => c + 1)}>
            Try again
          </button>
        </div>
      )}

      {!error && !data && <p className="loading-text">Loading dashboard...</p>}

      {!error && data && (
        // Keep the old numbers on screen while new ones load, just faded.
        <div className={isLoading ? 'dashboard is-loading' : 'dashboard'}>
          <DashboardContent
            data={data}
            isToday={isToday}
            liveCount={liveCount}
            isConnected={isConnected}
          />
        </div>
      )}
    </div>
  );
}

// Turns the raw API responses into what the cards and charts need.
function DashboardContent({ data, isToday, liveCount, isConnected }) {
  const { footfall, prevFootfall, dwell, prevDwell, occupancy, prevOccupancy, demographics } = data;
  const compareLabel = isToday ? 'yesterday' : 'the day before';

  const buckets = occupancy.buckets ?? [];
  const prevBuckets = prevOccupancy.buckets ?? [];

  // Occupancy card:
  //  - Today: the live Socket.IO count; until the first event arrives,
  //    fall back to the latest hourly value from the API
  //  - A past day: the average across all hours of that day
  const hasLiveCount = isToday && liveCount !== undefined;
  let occupancyNow;
  if (!isToday) {
    occupancyNow = averageOf(buckets);
  } else if (hasLiveCount) {
    occupancyNow = liveCount;
  } else {
    occupancyNow = lastAvg(buckets);
  }
  const occupancyBefore = isToday ? lastAvg(prevBuckets) : averageOf(prevBuckets);

  // Chart data: { time: "13:00", occupancy: 114.4 }
  const occupancyData = buckets.map((b) => ({ time: getHourLabel(b.local), occupancy: b.avg }));
  const liveTime = isToday && occupancyData.length ? occupancyData.at(-1).time : null;

  // Demographics: hourly male/female, plus the day's totals for the donut.
  const demoBuckets = demographics.buckets ?? [];
  const demographicsData = demoBuckets.map((b) => ({
    time: getHourLabel(b.local),
    male: b.male,
    female: b.female,
  }));
  const totalMale = demoBuckets.reduce((sum, b) => sum + b.male, 0);
  const totalFemale = demoBuckets.reduce((sum, b) => sum + b.female, 0);

  const hasData = footfall.footfall > 0 || buckets.some((b) => b.avg > 0);

  return (
    <>
      <h2 className="section-title">Occupancy</h2>
      <div className="stats-row">
        <StatCard
          title={
            isToday ? (
              <>
                Live Occupancy <LiveBadge isLive={isConnected && hasLiveCount} />
              </>
            ) : (
              'Avg Occupancy'
            )
          }
          value={formatNumber(occupancyNow)}
          change={getChange(occupancyNow, occupancyBefore)}
          compareLabel={compareLabel}
        />
        <StatCard
          title={isToday ? "Today's Footfall" : 'Footfall'}
          value={formatNumber(footfall.footfall)}
          change={getChange(footfall.footfall, prevFootfall.footfall)}
          compareLabel={compareLabel}
        />
        <StatCard
          title="Avg Dwell Time"
          value={formatDwell(dwell.avgDwellMinutes)}
          change={getChange(dwell.avgDwellMinutes, prevDwell.avgDwellMinutes)}
          compareLabel={compareLabel}
        />
      </div>

      {hasData ? (
        <>
          <OccupancyChart data={occupancyData} liveTime={liveTime} />

          <h2 className="section-title">Demographics</h2>
          <div className="demographics-row">
            <DemographicsPie male={totalMale} female={totalFemale} />
            <DemographicsChart data={demographicsData} />
          </div>
        </>
      ) : (
        <div className="empty-box">No occupancy data is available for this day.</div>
      )}
    </>
  );
}

// Small dot next to "Live Occupancy": green "Live" while socket data is flowing.
function LiveBadge({ isLive }) {
  return (
    <span className={isLive ? 'live-badge is-live' : 'live-badge'}>
      <span className="live-dot" />
      {isLive ? 'Live' : 'Connecting...'}
    </span>
  );
}

// Helpers for the occupancy card.
function lastAvg(buckets) {
  return buckets.length ? buckets.at(-1).avg : 0;
}

function averageOf(buckets) {
  if (!buckets.length) return 0;
  return buckets.reduce((sum, b) => sum + b.avg, 0) / buckets.length;
}

export default OverviewPage;
