// One place for the backend address.
// Vite only exposes environment variables that start with "VITE_".
// If the .env file is missing, we fall back to the staging server.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com';
