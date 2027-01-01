# Build Prism

[Open the simulator](https://pickle233333.github.io/Pickle233333/build-prism/) · [Example graph](sample.json)

Use a synthetic seven-task release pipeline or import a JSON array of tasks. A task has a unique string `id`, an integer `ms` duration and optional `deps` listing prerequisite IDs. Order does not matter. The UI accepts 250 tasks within 1 MB. The CLI supports 5,000 tasks. Neither executes build commands.

## Reproduce the experiment

From this directory, using Node 22 or later:

```sh
node cli.mjs sample.json
node --test graph.test.mjs
```

The CLI also reads standard input. The sample has 4,860 ms of serial work and a 3,000 ms critical path. Change Index from 650 to 1,500 ms. Packaging now waits for indexing and the finish moves to 3,320 ms. Reset restores the most recently loaded graph.

A topological pass schedules each task at the latest finish of its prerequisites. A reverse pass computes how long a task can be delayed without delaying the final result. Orange bars have zero slack, including ties. Both passes take O(V + E) time. The estimate assumes unlimited workers, fixed durations and no cache hits.

The browser demo uses the same analyzer and exports timing data as JSON. Serve the parent directory over HTTP to load the example and shared CSS.

Inspiration: [Ninja](https://github.com/ninja-build/ninja) and its approach to build dependencies. Independent implementation. No Ninja code or build-file parser is included.
