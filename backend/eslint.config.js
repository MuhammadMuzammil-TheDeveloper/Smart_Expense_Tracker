import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: {
      // Express recognises an error handler by its four parameters, so unused ones may stay.
      'no-unused-vars': ['error', { args: 'none' }],
      eqeqeq: 'error',
      'prefer-const': 'error',
    },
  },
  { files: ['tests/**'], languageOptions: { globals: globals.jest } },
];
