# Locale Relay

[Try the inspector](https://pickle233333.github.io/Pickle233333/locale-relay/) · [Example input](sample.json)

Compare two JSON catalogs for missing strings, blank translations and changed placeholders.

Input has two nested objects called `source` and `target` with string leaves. Paths use JSON Pointer escaping. Named placeholders such as `{name}` and explicitly numbered printf arguments can move. Unnumbered argument order matters. This is a lightweight check for common format tokens. It does not parse ICU plurals or assess translation quality.

Run from this directory with Node 22 or later. No dependencies required.

```sh
node --test check.test.mjs
node cli.mjs sample.json
```

The CLI reads a JSON file or standard input and prints a JSON report. Exit code 0 means no issues found, 1 means findings (the example intentionally has some), and 2 means the file or data structure was invalid. To run the web UI, serve the parent directory over HTTP.
