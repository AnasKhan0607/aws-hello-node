// A scheduled job: three rows in, one line out, exit 0.
const db = require('./db');
(async () => {
  const c = await db.connect();
  const tag = 'run-' + new Date().toISOString();
  await c.query('INSERT INTO drill_queue (tag) SELECT $1 FROM generate_series(1, 3)', [tag]);
  console.log(`enqueue: enqueued 3 row(s) tagged ${tag}`);
  await c.end();
})().catch(e => { console.error('enqueue:', e.message); process.exit(1); });
