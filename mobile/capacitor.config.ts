import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.poketrako.app',
  appName: 'Poketrako',
  webDir: 'dist',
  server: {
    // For development: allow connection to local API
    cleartext: true,
    androidScheme: 'https',
  },
};

export default config;
