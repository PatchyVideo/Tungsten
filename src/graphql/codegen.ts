import type { CodegenConfig } from '@graphql-codegen/cli'

const config: CodegenConfig = {
  overwrite: true,
  schema: './src/graphql/schema.graphql',
  generates: {
    './src/graphql/dist/types.ts': {
      plugins: [
        'typescript',
      ],
      config: {
        useImplementingTypes: true,
        addUnderscoreToArgsType: true,
        nonOptionalTypename: true,
        scalars: {
          DateTimeUtc: 'string',
          UtcDateTime: 'string',
          ObjectId: 'string',
        },
      },
    },
    './src/graphql/dist/graphql.fragment.ts': {
      plugins: [
        'fragment-matcher',
      ],
    },
  },
}

export default config
