import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['js/data/generated/'] },
  js.configs.recommended,
  {
    languageOptions: { globals: globals.browser },
    rules: {
      eqeqeq: 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': 'error',
      'no-shadow': 'error',
    },
  },
  { files: ['tests/**'], languageOptions: { globals: globals.node } },
];
