module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  testTimeout: 30000,
  globalTeardown: '<rootDir>/tests/helpers/globalTeardown.js',
  coveragePathIgnorePatterns: ['/node_modules/', '/tests/', '/scripts/']
};
