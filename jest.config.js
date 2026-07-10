module.exports = {
  preset: "jest-expo",
  watchman: false,
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  setupFilesAfterEnv: ["@testing-library/react-native/extend-expect"],
  testPathIgnorePatterns: ["/node_modules/"],
};
