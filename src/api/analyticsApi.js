import apiClient from './client.js';

// All analytics endpoints are POST and take the same base body:
//   siteId  - which site (from GET /api/sites)
//   fromUtc - start time in epoch milliseconds (UTC)
//   toUtc   - end time in epoch milliseconds (UTC)

// POST /api/analytics/footfall
// Returns: { siteId, fromUtc, toUtc, footfall }
// "footfall" = number of entry events in the period (not unique visitors).
export async function getFootfall(siteId, fromUtc, toUtc) {
  const response = await apiClient.post('/api/analytics/footfall', { siteId, fromUtc, toUtc });
  return response.data;
}

// POST /api/analytics/dwell
// Returns: { siteId, fromUtc, toUtc, avgDwellMinutes, dwellRecords }
export async function getDwell(siteId, fromUtc, toUtc) {
  const response = await apiClient.post('/api/analytics/dwell', { siteId, fromUtc, toUtc });
  return response.data;
}

// POST /api/analytics/occupancy
// Returns: { siteId, fromUtc, toUtc, timezone, buckets: [{ utc, local, avg }] }
// One bucket per hour; "avg" = average people inside during that hour.
export async function getOccupancy(siteId, fromUtc, toUtc) {
  const response = await apiClient.post('/api/analytics/occupancy', { siteId, fromUtc, toUtc });
  return response.data;
}

// POST /api/analytics/demographics
// Returns: { siteId, fromUtc, toUtc, timezone, buckets: [{ utc, local, male, female }] }
export async function getDemographics(siteId, fromUtc, toUtc) {
  const response = await apiClient.post('/api/analytics/demographics', { siteId, fromUtc, toUtc });
  return response.data;
}

// POST /api/analytics/entry-exit  (paginated)
// Body adds: pageSize (default 50), pageNumber (starts at 1)
// Returns: { siteId, totalRecords, totalPages, pageNumber, pageSize,
//            records: [{ personId, personName, gender, zoneName, severity,
//                        entryUtc, entryLocal, exitUtc, exitLocal, dwellMinutes }] }
// exitUtc / exitLocal / dwellMinutes are null while the person is still inside.
export async function getEntryExit(siteId, fromUtc, toUtc, pageNumber = 1, pageSize = 50) {
  const response = await apiClient.post('/api/analytics/entry-exit', {
    siteId,
    fromUtc,
    toUtc,
    pageNumber,
    pageSize,
  });
  return response.data;
}
