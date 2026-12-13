
module.exports = ({ config }) => {
  const isDevelopmentBuild =
    process.env.EAS_BUILD_PROFILE === "development";

  return {
    ...config,

    name: isDevelopmentBuild ? "RydLink Dev" : config.name,

    android: {
      ...config.android,
      package: isDevelopmentBuild
        ? "com.rydlink.app.dev"
        : "com.rydlink.app",
    },
  };
};
