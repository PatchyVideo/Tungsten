import antfu from '@antfu/eslint-config'

export default antfu({
  unocss: true,
  ignores: [
    'tsconfig.*',
  ],
  rules: {
    'antfu/no-import-dist': 'off',
    'antfu/reasonable-newline': 'off',
    'style/operator-linebreak': ['error', 'before', { overrides: { '=': 'after' } }],
  },
}, {
  files: ['pnpm-workspace.yaml'],
  rules: {
    'pnpm/yaml-enforce-settings': ['error', { requiredFields: ['allowBuilds'] }],
  },
})
