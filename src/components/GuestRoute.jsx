import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// The opposite of ProtectedRoute: only for pages meant for logged-OUT users (the Login page).
// As soon as the user is logged in, send them to the page they originally asked for
// (saved by ProtectedRoute in location.state.from), or to the dashboard.
function GuestRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (isAuthenticated) {
    const redirectTo = location.state?.from || '/';
    return <Navigate to={redirectTo} replace />;
  }
  return <Outlet />;
}

export default GuestRoute;
