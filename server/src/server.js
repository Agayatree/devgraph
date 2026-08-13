import app from './app.js';
import { initDriver } from './config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Initialize database driver on startup
console.log('🔄 Initializing database driver...');
initDriver()
  .then(() => {
    console.log('🔌 Database connectivity check complete.');
  })
  .catch((err) => {
    console.warn(' Server warning: Database is currently offline. Server will start, but API endpoints requiring CognoDB will fail until configuration is corrected.');
  })
  .finally(() => {
    // Start listening
    app.listen(PORT, () => {
      console.log(` DevGraph Server is listening on http://localhost:${PORT}`);
    });
  });
