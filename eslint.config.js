// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const FRAMEWORKS = ['react', 'react/*', 'react-native', 'react-native-*', 'expo', 'expo-*', '@shopify/*'];

/** Impede que uma camada interna importe uma externa. */
const layer = (name, forbidden) => ({
  files: [`src/${name}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': [
      'error',
      { patterns: [{ group: forbidden, message: `A camada ${name} não pode depender disso.` }] },
    ],
  },
});

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  layer('domain', [...FRAMEWORKS, '**/application/**', '**/infrastructure/**', '**/presentation/**', '**/composition*']),
  layer('application', [...FRAMEWORKS, '**/infrastructure/**', '**/presentation/**', '**/composition*']),
  layer('infrastructure', ['**/presentation/**', '**/composition*']),
  layer('presentation', ['**/infrastructure/**']),
]);
