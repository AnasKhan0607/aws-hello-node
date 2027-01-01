// Phase 20's drill (bootstrap/99j-processes/drill-processes.sh, in the platform
// repository). Shared by the worker and the jobs: the tenant's own database,
// through the DATABASE_URL every process is given exactly as the web process is.
const { Client } = require('pg');
exports.connect = async () => {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  await c.query(`CREATE TABLE IF NOT EXISTS drill_queue (
    id serial PRIMARY KEY, tag text NOT NULL, done_at timestamptz)`);
  return c;
};
