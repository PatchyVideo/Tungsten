import type { CodegenConfig } from '@graphql-codegen/cli'

export default {
  schema: 'https://patchyvideo.com/be/gql/graphql',
  generates: {
    './src/graphql/schema.graphql': {
      plugins: ['schema-ast'],
    },
  },
} satisfies CodegenConfig
