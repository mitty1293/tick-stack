const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqliteがweb環境でwasmを利用するための設定
if (config.resolver && config.resolver.assetExts) {
  config.resolver.assetExts.push('wasm');
}

module.exports = config;
