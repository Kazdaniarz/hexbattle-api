# Tools

The scripts behind the `pnpm` commands of this repository: building and checking the API, the images, the local server and the checks CI runs. They run with Node 24 directly from TypeScript (no build step). The root [README](../README.md#development) lists the commands.

## Tech stack

| Part    | Choice                                                                  |
| ------- | ----------------------------------------------------------------------- |
| Runtime | Node 24, TypeScript run directly (type stripping)                       |
| Schemas | `@hexbattle/schema` (Zod 4) – parsing, JSON Schema output               |
| Images  | sharp (PNG masters → WebP sizes, cached by hash), SVG logos as they are |
| Server  | Node's own HTTP server                                                  |

## Folder structure

```
tools/
├─ build.ts                  pnpm build (/ build:release): check the data, write dist/v1/ with JSON and images
├─ serve.ts                  pnpm serve: the built API and the query service on localhost
├─ assets-manifest.ts        pnpm assets:manifest: refresh assets.manifest.json from the masters folder
├─ images-fetch.ts           pnpm images:fetch: download the published images for a copy without the masters
├─ editor-schemas.ts         pnpm schema:editor: JSON Schemas for editor checks of data/ (git-ignored output)
├─ schema-declarations.ts    pnpm schema:declarations: the npm package's type declarations lose no type
├─ check-data-branch.ts      CI on data/… branches: only the data changed
├─ readme-sync.ts            pnpm readme:sync: the README's data records and data release rewritten
├─ check-data.ts             pnpm check:data: formatting and tests – what a data change can break (the dashboard)
├─ test-time-zones.ts        pnpm test:tz: the tests under several time zones
├─ lib/
│  ├─ build.ts               the build steps in order, its report
│  ├─ data-files.ts          reading and parsing every data file
│  ├─ validate/              the cross-checks: ids, references, release order, skins, languages, parameters
│  ├─ derive.ts              values the build computes: tile HP, Inicjatywa, Moduł reach, completeness, skin coverage
│  ├─ board.ts               the standard board: flat-top hexes, the play area and the outer ring
│  ├─ assets.ts, images.ts   the image manifest and the image step (sizes, hashed names, SVG checks)
│  ├─ fetch-images.ts        downloading published images
│  ├─ json-schema.ts         JSON Schema output of the schemas
│  ├─ query.ts, server.ts    the query service and the local server
│  ├─ http-headers.ts        the API's response headers (one source for the local server and the proxy)
│  ├─ data-branch.ts         what a data branch may change
│  ├─ readme-examples.ts     the README's JSON examples: finding them, their records, rewriting them
│  └─ issues.ts              the build's issue list (codes, paths)
└─ README.md
```

## Key files

| File                    | What it does                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `build.ts`              | the one entry for a build; `--release` also requires what a public release needs (e.g. every official army's release order)                |
| `lib/validate/index.ts` | runs every cross-check after the schemas; each problem gets a stable code (`E_…`) and the path in the file                                 |
| `check-data-branch.ts`  | keeps the dashboard's publications to data only, so a data branch can never change code, workflows or dependencies                         |
| `readme-sync.ts`        | keeps the README's record examples equal to the data and its data release equal to the version; the dashboard runs it on every publication |
| `check-data.ts`         | the dashboard's last step before a publication goes to GitHub: Prettier and the tests, so a data change never fails CI there               |
