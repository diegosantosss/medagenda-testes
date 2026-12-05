module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/api/**/*.test.cjs'],
  setupFilesAfterEnv: ['<rootDir>/tests/support/jest-hooks.cjs'],
  testTimeout: 30000,
  verbose: true
};
