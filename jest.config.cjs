/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.[jt]s?(x)', '**/?(*.)+(spec|test).[jt]s?(x)'],
  cacheDirectory: '<rootDir>/node_modules/.cache/jest',
  clearMocks: true,
  restoreMocks: true,
  setupFiles: ['<rootDir>/src/tests/jest.polyfills.js'],
  setupFilesAfterEnv: ['<rootDir>/src/tests/setupTests.js'],
  testEnvironmentOptions: {
    customExportConditions: ['node', 'require', 'default'],
  },
  moduleNameMapper: {
    '\\.(css|less|scss)$': 'identity-obj-proxy',
  },
  transform: {
    '^.+\\.(js|jsx|mjs)$': 'babel-jest',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(@apollo/client|ts-invariant|zen-observable-ts|graphql|msw|@mswjs|until-async|@open-draft)/)',
  ],
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/main.jsx',
    '!src/mocks/browser.js',
    '!src/mocks/server.js',
    '!src/tests/**',
    '!src/**/*.test.{js,jsx}',
    '!src/assets/**',
  ],
  coverageReporters: ['json', 'lcov', 'text', 'clover', 'html'],
  coverageThreshold: {
    global: {
      statements: 90,
      functions: 90,
      lines: 90,
      branches: 90,
    },
  },
}
