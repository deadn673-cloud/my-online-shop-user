import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.myonlineshop.user',
  appName: 'My Online Shop',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
