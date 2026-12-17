import { useAuth } from '../context/AuthContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { ChevronDownIcon, LocationIcon } from './Icons.jsx';
import AlertsBell from './AlertsBell.jsx';
import { getInitials } from '../utils/format.js';

// Top bar from Figma: "Crowd Solutions" | site dropdown ............ user avatar
function Header() {
  const { user } = useAuth();
  const { sites, selectedSite, selectSite, isLoading, error } = useSite();

  return (
    <header className="header">
      <div className="header-left">
        <span className="header-title">Crowd Solutions</span>
        <span className="header-divider" aria-hidden="true" />

        {/* Site picker: the list comes from GET /api/sites */}
        {error ? (
          <span className="header-error">Could not load sites: {error}</span>
        ) : (
          <div className="site-select">
            <LocationIcon />
            <select
              aria-label="Select site"
              value={selectedSite?.siteId ?? ''}
              onChange={(e) => selectSite(e.target.value)}
              disabled={isLoading}
            >
              {isLoading && <option value="">Loading sites...</option>}
              {sites.map((site) => (
                <option key={site.siteId} value={site.siteId}>
                  {site.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon />
          </div>
        )}
      </div>

      <div className="header-right">
        <AlertsBell />
        <div className="avatar" title={`${user?.name ?? ''} (${user?.email ?? ''})`}>
          {getInitials(user?.name)}
        </div>
      </div>
    </header>
  );
}

export default Header;
