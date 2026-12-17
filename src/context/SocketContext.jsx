import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API_BASE_URL } from '../config.js';
import { useAuth } from './AuthContext.jsx';

// Keep only the newest alerts so memory doesn't grow forever.
const MAX_ALERTS = 100;

// Brief section 6 - "Alerts and Live Occupancy"
// The backend pushes real-time events over Socket.IO, so the UI does not
// need to keep polling the APIs. One connection is shared by the whole app.
//
// Events (shapes seen on the staging server):
//   "alert"          { ts, eventId, direction: "entry"|"exit", personName,
//                      severity: "low"|"medium"|"high", zoneName, siteId, siteName, ... }
//   "live_occupancy" { ts, siteId, siteOccupancy, zoneId, zoneOccupancy, genderCount }
const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token } = useAuth();

  const [isConnected, setIsConnected] = useState(false);
  // Latest people count per site: { [siteId]: { count, ts } }
  const [liveOccupancy, setLiveOccupancy] = useState({});
  // Newest alert first, for every site (the header filters by the selected site).
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    if (!token) return;

    // Open the connection. The server rejects it with "Authentication error"
    // unless we send the same JWT we use for the REST APIs.
    const socket = io(API_BASE_URL, {
      transports: ['websocket'], // as in the brief's example code
      auth: { token },
    });

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    socket.on('connect_error', () => setIsConnected(false));

    socket.on('live_occupancy', (event) => {
      // Functional update: copy the previous object and replace just this site.
      setLiveOccupancy((prev) => ({
        ...prev,
        [event.siteId]: { count: event.siteOccupancy, ts: event.ts },
      }));
    });

    socket.on('alert', (alert) => {
      setAlerts((prev) => [alert, ...prev].slice(0, MAX_ALERTS));
    });

    // Cleanup: runs on logout (token becomes null) or when the layout unmounts.
    // Without it, old connections would stay open and events would arrive twice.
    return () => {
      socket.disconnect();
    };
  }, [token]);

  const value = { isConnected, liveOccupancy, alerts };
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used inside <SocketProvider>');
  }
  return context;
}
