import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { SiteProvider } from '../context/SiteContext.jsx';
import { SocketProvider } from '../context/SocketContext.jsx';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';

// The frame shared by every logged-in page:
//   [ Sidebar ] [ Header                       ]
//   [         ] [ <Outlet /> = the current page ]
function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    // These providers live here (not in App.jsx) because both GET /api/sites
    // and the Socket.IO connection need a token, and this layout only renders after login.
    <SiteProvider>
      <SocketProvider>
        <div className="app-layout">
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed((prev) => !prev)}
          />
          <div className="app-main">
            <Header />
            <main className="page-content">
              <Outlet />
            </main>
          </div>
        </div>
      </SocketProvider>
    </SiteProvider>
  );
}

export default AppLayout;
