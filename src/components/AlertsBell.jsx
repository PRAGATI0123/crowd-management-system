import { useState } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import { useSite } from '../context/SiteContext.jsx';

// Bell icon in the header (from Figma) with a red badge for new alerts.
// Clicking it opens a panel listing live entry/exit alerts for the selected site.
// Brief 6: "visualize important movement activity and highlight areas
//           that may require operator attention" -> colour by severity.
function AlertsBell() {
  const { alerts, isConnected } = useSocket();
  const { selectedSite } = useSite();
  const [isOpen, setIsOpen] = useState(false);
  // Time the panel was last opened; alerts newer than this are "unread".
  const [lastSeenTs, setLastSeenTs] = useState(() => Date.now());

  // Alerts arrive for every site; show only the selected one.
  const siteAlerts = alerts.filter((alert) => alert.siteId === selectedSite?.siteId);
  // While the panel is open the user is looking at the alerts, so nothing is unread.
  const unreadCount = isOpen ? 0 : siteAlerts.filter((alert) => alert.ts > lastSeenTs).length;

  function togglePanel() {
    setIsOpen((prev) => !prev);
    setLastSeenTs(Date.now()); // opening or closing marks everything as read
  }

  return (
    <div className="alerts">
      <button
        type="button"
        className="bell-button"
        onClick={togglePanel}
        aria-label={`Alerts, ${unreadCount} new`}
        aria-expanded={isOpen}
      >
        <BellIcon />
        {unreadCount > 0 && <span className="bell-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
      </button>

      {isOpen && (
        <>
          {/* Invisible layer behind the panel: clicking outside closes it */}
          <div className="alerts-backdrop" onClick={togglePanel} />

          <div className="alerts-panel" role="dialog" aria-label="Live alerts">
            <div className="alerts-panel-header">
              <strong>Live Alerts</strong>
              <span className={isConnected ? 'connection is-on' : 'connection'}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>

            {siteAlerts.length === 0 ? (
              <p className="alerts-empty">No alerts for {selectedSite?.name ?? 'this site'} yet.</p>
            ) : (
              <ul className="alerts-list">
                {siteAlerts.map((alert) => (
                  <AlertItem key={alert.eventId} alert={alert} timeZone={selectedSite?.timezone} />
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// One row: "Pauline Steuber exited Dubai Mall HIGH Zone   12:45:30   [HIGH]"
function AlertItem({ alert, timeZone }) {
  const isEntry = alert.direction === 'entry';

  // Show the time in the site's own time zone, like the rest of the dashboard.
  const time = new Date(alert.ts).toLocaleTimeString('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <li className={`alert-item severity-${alert.severity}`}>
      <span className={isEntry ? 'direction entry' : 'direction exit'}>{isEntry ? '→' : '←'}</span>
      <div className="alert-text">
        <p>
          <strong>{alert.personName}</strong> {isEntry ? 'entered' : 'exited'} {alert.zoneName}
        </p>
        <span className="alert-time">{time}</span>
      </div>
      <span className="severity-tag">{alert.severity}</span>
    </li>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </svg>
  );
}

export default AlertsBell;
