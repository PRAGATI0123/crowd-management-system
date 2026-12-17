import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration: the React plugin lets Vite understand JSX
// and gives us fast refresh (page updates without losing state).
export default defineConfig({
  plugins: [react()],
});
