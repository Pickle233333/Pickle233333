# Shelfscan

[Explore the synthetic demo](https://pickle233333.github.io/Pickle233333/shelfscan/)

Turn a project directory into a searchable, offline HTML report. Filter by file type, compare duplicate groups and open files from their original locations. Requires Node.js 22+ and no packages.

```sh
node --test test.mjs
node cli.mjs ./some-directory shelf.html
```

The report is written inside the directory and never overwrites an existing file. Give each run a new filename. The report contains relative paths. Keep it private. Open reports and linked files only in directories you trust.

Shelfscan walks a stable local directory, skipping hidden entries, symlinks and node_modules. It buckets regular files by length and streams SHA-256 only for nonempty candidates with multiple file identities. Hard links to the same inode count once. Files that change size or modification time while hashing are flagged as skipped. Extra bytes describe matching contents, not guaranteed savings on compressed or deduplicated disks. The scanner has no move or delete command.

Run `node demo.mjs` to regenerate the public example from the eight synthetic rows in that script.
