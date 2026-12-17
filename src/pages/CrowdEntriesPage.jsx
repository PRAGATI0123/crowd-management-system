import { useEffect, useState } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { getEntryExit } from '../api/analyticsApi.js';
import { getErrorMessage } from '../api/client.js';
import { getTimeRanges } from '../utils/time.js';
import { formatDwell, formatNumber, formatTimeInZone, getInitials } from '../utils/format.js';
import DaySelect from '../components/DaySelect.jsx';
import Pagination from '../components/Pagination.jsx';

const PAGE_SIZE = 10;

// Brief 5.3 - Crowd Entries page (visit-level records)
//   Visitor name, Gender, Entry time, Exit time, Dwell time, Pagination controls
//   API: POST /api/analytics/entry-exit (paginated)
function CrowdEntriesPage() {
  const { selectedSite } = useSite();
  const [daysAgo, setDaysAgo] = useState(0);
  const [refreshCount, setRefreshCount] = useState(0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Crowd Entries</h1>
        <div className="page-actions">
          <button type="button" className="btn-outline" onClick={() => setRefreshCount((c) => c + 1)}>
            Refresh
          </button>
          <DaySelect value={daysAgo} onChange={setDaysAgo} />
        </div>
      </div>

      {!selectedSite ? (
        <p className="loading-text">Loading sites...</p>
      ) : (
        // The "key" makes React create a brand-new table (fresh state, back to page 1)
        // whenever the site, the day, or Refresh changes.
        <EntriesTable
          key={`${selectedSite.siteId}-${daysAgo}-${refreshCount}`}
          siteId={selectedSite.siteId}
          timeZone={selectedSite.timezone}
          daysAgo={daysAgo}
        />
      )}
    </div>
  );
}

function EntriesTable({ siteId, timeZone, daysAgo }) {
  // Fix the time window once, when the table is created. For "today" the end is "now";
  // if it moved on every page click, new visitors would shift rows between pages.
  const [range] = useState(() => getTimeRanges(timeZone, daysAgo).current);

  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null); // { records, totalRecords, totalPages, ... }
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  // Fetch one page whenever the page number changes.
  useEffect(() => {
    let ignore = false;

    async function loadPage() {
      setIsLoading(true);
      setError('');
      try {
        const data = await getEntryExit(siteId, range.fromUtc, range.toUtc, page, PAGE_SIZE);
        if (!ignore) setResult(data);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    loadPage();
    return () => {
      ignore = true;
    };
  }, [siteId, range, page, retryCount]);

  if (error) {
    return (
      <div className="error-box" role="alert">
        <span>Could not load entries: {error}</span>
        <button type="button" className="btn-secondary" onClick={() => setRetryCount((c) => c + 1)}>
          Try again
        </button>
      </div>
    );
  }

  if (!result) {
    return <p className="loading-text">Loading entries...</p>;
  }

  const { records, totalRecords, totalPages } = result;

  if (totalRecords === 0) {
    return <div className="empty-box">No visitors were recorded for this day.</div>;
  }

  // "Showing 11-20 of 1,869 entries". Use the page number from the response, so the text
  // matches the rows on screen while the next page is still loading.
  const shownPage = Number(result.pageNumber) || page;
  const firstRow = (shownPage - 1) * PAGE_SIZE + 1;
  const lastRow = firstRow + records.length - 1;

  return (
    <div className={isLoading ? 'table-card is-loading' : 'table-card'}>
      <div className="table-scroll">
        <table className="entries-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Sex</th>
              <th scope="col">Entry</th>
              <th scope="col">Exit</th>
              <th scope="col">Dwell Time</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <EntryRow
                // personId alone may repeat if someone visits twice, so add the entry time.
                key={`${record.personId}-${record.entryUtc}`}
                record={record}
                timeZone={timeZone}
                isToday={daysAgo === 0}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span className="table-summary">
          Showing {formatNumber(firstRow)}–{formatNumber(lastRow)} of {formatNumber(totalRecords)} entries
        </span>
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          disabled={isLoading}
        />
      </div>
    </div>
  );
}

function EntryRow({ record, timeZone, isToday }) {
  // No exit in the time window:
  //  - today     -> the visitor is still inside the venue (brief 2: "Which visitors are still inside?")
  //  - a past day -> they left after midnight, outside the window, so we just don't know the exit
  const hasNoExit = record.exitUtc === null;

  return (
    <tr>
      <td>
        <div className="person">
          <span className={`person-avatar ${record.gender}`}>{getInitials(record.personName)}</span>
          {record.personName}
        </div>
      </td>
      <td className="capitalize">{record.gender}</td>
      <td>{formatTimeInZone(record.entryUtc, timeZone)}</td>
      <td>{hasNoExit ? '--' : formatTimeInZone(record.exitUtc, timeZone)}</td>
      <td>
        {!hasNoExit && formatDwell(record.dwellMinutes)}
        {hasNoExit && isToday && <span className="inside-badge">Still inside</span>}
        {hasNoExit && !isToday && <span className="muted-text">No exit recorded</span>}
      </td>
    </tr>
  );
}

export default CrowdEntriesPage;
