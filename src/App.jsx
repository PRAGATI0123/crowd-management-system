import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import GuestRoute from './components/GuestRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import CrowdEntriesPage from './pages/CrowdEntriesPage.jsx';

// The three screens from the brief (section 4):
//   /login    -> Login screen          (only when logged out)
//   /         -> Overview dashboard    (login required)
//   /entries  -> Crowd Entries page    (login required)
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          {/* Login required, then the shared layout (sidebar + header) around each page */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/entries" element={<CrowdEntriesPage />} />
            </Route>
          </Route>

          {/* Any unknown URL goes back to the dashboard (or login if logged out). */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
