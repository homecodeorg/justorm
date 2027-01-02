/** @type {import('ts-jest').JestConfigWithTsJest} */
const jestConfig = {
  transform: {
    // The only TypeScript transform: ts-jest's default preset adds its own
    // non-ESM one, which would match first
    '^.+\\.tsx?$': ['ts-jest', { useESM: true }],
  },
  extensionsToTreatAsEsm: ['.ts', '.tsx'], // Treat TypeScript files as ESM
  silent: false,
};

export default jestConfig;
