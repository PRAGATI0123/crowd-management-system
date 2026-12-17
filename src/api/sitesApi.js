import apiClient from './client.js';

// GET /api/sites
// Returns: [{ siteId, name, city, country, timezone, zones: [{ zoneId, name, securityLevel }] }]
// Used for the site dropdown in the header (e.g. "Dubai Mall").
export async function getSites() {
  const response = await apiClient.get('/api/sites');
  return response.data;
}
