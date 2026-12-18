# Contributing to PatchyVideo/Tungsten

Use Node.js 24 and pnpm 11.5.2. The exact development versions are in
`.nvmrc` and the `packageManager` field of `package.json`.

## First checkout

```bash
git clone https://github.com/PatchyVideo/Tungsten
cd Tungsten
nvm install
nvm use
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm build
pnpm lint
pnpm dev
```

If you use another Node version manager, select the version in `.nvmrc`
instead of running the two nvm commands.

Both `pnpm dev` and `pnpm build` generate GraphQL types from the checked-in
schema without contacting the API. Vite generates the auto-import and
component declarations. The build then runs `vue-tsc` against those declarations.
Use the build exit status to decide whether to publish. A failed type check
can leave files in `dist/`.

## GraphQL changes

- Run `pnpm codegen` to regenerate local types from `src/graphql/schema.graphql`.
- Run `pnpm codegen:refresh` only when updating the API snapshot. It reads the
  live PatchyVideo schema and regenerates the local types. Review the schema
  diff and run `pnpm build` before committing the snapshot with related changes.
- Use [GraphiQL](https://patchyvideo.com/be/gql/graphiql) to explore the API.

For editor support, install the recommended Visual Studio Code extensions.
Run `pnpm lint:fix` to apply automatic lint fixes.
