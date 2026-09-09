# aws-hello-node

The subject of [Anas Web Services](https://anaswebservices.com)' build and
deploy drills. It exists to be built and deployed, repeatedly, by a pipeline
that is being tested — not to do anything useful.

```
GET /  →  {"app":"aws-hello-node","drill":"…","uptimeSeconds":…,"uid":1000}
```

## Why it looks like this

**It listens on `$PORT`.** A drill whose subject exits immediately proves the
image was pulled and started, and nothing about whether the build produced
something that runs.

**It serves the contents of `DRILL`.** The deploy drill writes a timestamp into
that file and pushes. Because the response changes with it, the drill can
assert that the *new code* is answering — not merely that an image tag in git
changed.

**It has no dependencies.** The drill runs often enough that an `npm install`
would dominate it, and the Node provider's detection and start command are
exercised without any.

**There is no Dockerfile.** Working that out is the pipeline's job — that is
most of what is being tested.
