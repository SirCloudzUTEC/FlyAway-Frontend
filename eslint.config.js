import js from '@eslint/js'
import reactPlugin from 'eslint-plugin-react'

export default [
  js.configs.recommended,
  {
    plugins: { react: reactPlugin },
    rules: {
      'react/react-in-jsx-scope': 'off',
      'no-unused-vars': 'warn',
    },
    settings: { react: { version: 'detect' } },
    languageOptions: { globals: { window: true, localStorage: true, console: true, setTimeout: true, Promise: true } },
  },
]
