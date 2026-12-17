import { createContext, useContext, useEffect, useState } from 'react';
import { getSites } from '../api/sitesApi.js';
import { getErrorMessage } from '../api/client.js';

// Remember the chosen site so a page refresh keeps it.
const SITE_KEY = 'cms_site_id';

// Shares the list of sites and the currently selected site with every page.
// Every analytics API needs a "siteId", so the Overview and Crowd Entries
// pages read it from here.
const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [sites, setSites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState(() => sessionStorage.getItem(SITE_KEY));
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Load the site list once, when the logged-in layout first appears.
  useEffect(() => {
    let ignore = false; // set to true if the component unmounts before the request finishes

    async function loadSites() {
      try {
        const data = await getSites(); // GET /api/sites
        if (ignore) return;
        setSites(data);
        // Keep the saved site if it still exists, otherwise pick the first one.
        setSelectedSiteId((savedId) =>
          data.some((site) => site.siteId === savedId) ? savedId : data[0]?.siteId ?? null
        );
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    loadSites();
    return () => {
      ignore = true; // cleanup: ignore a late response
    };
  }, []); // [] = run only once

  function selectSite(siteId) {
    setSelectedSiteId(siteId);
    sessionStorage.setItem(SITE_KEY, siteId);
  }

  // The full site object: { siteId, name, city, country, timezone, zones }
  const selectedSite = sites.find((site) => site.siteId === selectedSiteId) || null;

  const value = { sites, selectedSite, selectSite, isLoading, error };

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite must be used inside <SiteProvider>');
  }
  return context;
}
