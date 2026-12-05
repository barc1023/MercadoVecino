import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.frescosdelistmo.mercadovecino',
  appName: 'mercadovecino',
  webDir: 'www',
  plugins: {
    // Muestra el aviso también cuando la app está abierta.
    PushNotifications: { presentationOptions: ['badge', 'sound', 'alert'] },
  },
};

export default config;
