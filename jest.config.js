module.exports = {
  testEnvironment: 'node',
  coveragePathIgnorePatterns: ['/node_modules/'],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 50,
      functions: 75,
      lines: 80,
    },
  },
  testTimeout: 30000,
};
