// The smallest app that can prove a deploy pipeline works.
//
// Two properties matter and both are deliberate:
//
//   1. It LISTENS, on process.env.PORT. "The pod is Running" otherwise proves
//      the image pulled, not that the build produced something that works.
//   2. It serves the contents of ./DRILL. That file is what the deploy drill
//      changes, so the HTTP response is different after a deploy — which is
//      the difference between proving an image tag changed and proving the
//      new code is what is answering.
//
// No dependencies, on purpose. A drill that runs repeatedly should not spend
// its time on an npm install, and this one exercises the Node provider's
// detection and start command without them.
//
// 2026-10-08, issue #261: this commit exists to give `testuser` a SECOND
// distinct sha. Both of that tenant's apps — `hello` and `api` — track this
// repository, so one push rebuilds both and each ends up with two real
// versions in its rollout history. Until that is true nothing can be rolled
// back at all: #246's recurse/prune window recreated both Deployments and took
// their ReplicaSet history with them, which is the precondition
// bootstrap/99c-writepath/drill-writepath.sh refuses on.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const port = process.env.PORT || 3000;
const started = new Date().toISOString();

function drill() {
  try {
    return fs.readFileSync(path.join(__dirname, 'DRILL'), 'utf8').trim();
  } catch {
    return 'no DRILL file in this build';
  }
}

const server = http.createServer((req, res) => {
  const body = {
    app: 'aws-hello-node',
    drill: drill(),
    startedAt: started,
    uptimeSeconds: Math.round(process.uptime()),
    node: process.version,
    // Not a secret and genuinely useful in a drill: it says which user the
    // built image ended up running as. A Railpack image declares no USER, so
    // this is 1000 only because the platform's Deployment says so.
    uid: typeof process.getuid === 'function' ? process.getuid() : null,
  };
  res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body, null, 2) + '\n');
});

server.listen(port, () => {
  console.log(`listening on ${port}`);
});
