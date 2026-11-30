import { createApp } from './app';
import { db } from './database/connection';

const port = Number(process.env.PORT || 4000);
const app = createApp();

const server = app.listen(port, () => {
  console.log(`SpendWise API listening on http://localhost:${port}`);
});

db.raw('select 1')
  .then(() => {
    console.log('Connected to PostgreSQL');
  })
  .catch((error: Error) => {
    console.error(`PostgreSQL connection failed: ${error.message}`);
    console.error('Create the database in pgAdmin 4, then check server/.env.');
  });

function shutdown() {
  server.close(() => {
    db.destroy()
      .catch(() => undefined)
      .finally(() => process.exit(0));
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
