# Notice Lens

[Try the inspector](https://pickle233333.github.io/Pickle233333/notice-lens/) · [Example input](sample.json)

Check asset credits for missing attribution, duplicate IDs and incomplete change notes.

Supply an array with `id`, `creator`, `source` (HTTP or HTTPS), `license`, `notice` (text or reference) and boolean `modified` fields. Modified assets need a `changes` description. The checker flags missing evidence and selected unresolved license labels. It does not fetch URLs, verify documents, evaluate legal terms or determine eligibility.

Run from this directory with Node 22 or later. No dependencies required.

```sh
node --test check.test.mjs
node cli.mjs sample.json
```

The CLI reads a JSON file or standard input and prints a JSON report. Exit code 0 means no issues found, 1 means findings (the example intentionally has some), and 2 means the file or data structure was invalid. To run the web UI, serve the parent directory over HTTP.
