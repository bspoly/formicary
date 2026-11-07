const nodeGlobals = {
  process: 'readonly',
  console: 'readonly',
  Buffer: 'readonly',
  URL: 'readonly',
  performance: 'readonly',
  setTimeout: 'readonly',
};

const browserGlobals = {
  window: 'readonly',
  document: 'readonly',
  localStorage: 'readonly',
  indexedDB: 'readonly',
  requestAnimationFrame: 'readonly',
  performance: 'readonly',
  console: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  AudioContext: 'readonly',
  Blob: 'readonly',
  URL: 'readonly',
  FileReader: 'readonly',
  OffscreenCanvas: 'readonly',
  ImageData: 'readonly',
  DOMMatrix: 'readonly',
  btoa: 'readonly',
  atob: 'readonly',
  navigator: 'readonly',
  TextEncoder: 'readonly',
  TextDecoder: 'readonly',
};

const rules = {
  'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
  'no-undef': 'error',
  'prefer-const': 'error',
  eqeqeq: 'error',
  'no-var': 'error',
};

export default [
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: browserGlobals },
    rules,
  },
  {
    files: ['src/{sim,pheromone,ants,brood,colony,surface,nest,rivals,player,chronicle,data}/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { console: 'readonly' },
    },
    rules: {
      ...rules,
      // Determinism is a hard invariant: all sim randomness must come from the seeded RNG.
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use the seeded RNG in sim code.' },
      ],
      'no-restricted-globals': ['error', 'Date', 'performance', 'window', 'document'],
    },
  },
  {
    files: ['test/**/*.js', 'tools/**/*.js', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: nodeGlobals },
    rules,
  },
];
