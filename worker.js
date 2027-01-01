// A worker: drains drill_queue every two seconds and says what it took.
// It also LISTENS on 8080, for one reason: the drill proves nothing can connect
// to a worker, and a refusal from a port nobody listens on proves nothing.
// Every socket gets an error handler: a probe that connects and exits at once
// resets the connection, and an unhandled 'error' on it killed the worker (#426).
require('node:net').createServer(s => { s.on('error', () => {}); s.end('a worker\n'); }).listen(8080);
const db = require('./db');
(async () => {
  const c = await db.connect();
  console.log('worker: listening on 8080 (the drill canary), draining drill_queue');
  for (;;) {
    const r = await c.query(`UPDATE drill_queue SET done_at = now() WHERE id IN (
      SELECT id FROM drill_queue WHERE done_at IS NULL ORDER BY id
      FOR UPDATE SKIP LOCKED LIMIT 50) RETURNING tag`);
    if (r.rowCount) {
      const left = await c.query('SELECT count(*)::int AS n FROM drill_queue WHERE done_at IS NULL');
      console.log(`worker: drained ${r.rowCount} row(s) tagged ${r.rows[0].tag}; ${left.rows[0].n} waiting`);
    }
    await new Promise(ok => setTimeout(ok, 2000));
  }
})().catch(e => { console.error('worker:', e.message); process.exit(1); });
