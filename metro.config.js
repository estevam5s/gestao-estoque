const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const originalResolveRequest = config.resolver?.resolveRequest;

const statusBarOriginSuffix = path.join('node_modules', 'expo-status-bar', 'src', 'StatusBar.ts');
const statusBarTypesPath = path.join(__dirname, 'node_modules', 'expo-status-bar', 'src', 'types.ts');

config.resolver = {
  ...config.resolver,
  resolveRequest(context, moduleName, platform) {
    if (
      moduleName === './StatusBar.types' &&
      context.originModulePath?.endsWith(statusBarOriginSuffix)
    ) {
      return {
        type: 'sourceFile',
        filePath: statusBarTypesPath,
      };
    }

    if (originalResolveRequest) {
      return originalResolveRequest(context, moduleName, platform);
    }

    return context.resolveRequest(context, moduleName, platform);
  },
};

module.exports = config;
