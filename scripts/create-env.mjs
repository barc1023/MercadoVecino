import { mkdirSync, writeFileSync } from 'node:fs';

const names = [
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID',
];
const missing = names.filter((name) => !process.env[name]);
if (missing.length) {
  throw new Error(`Missing GitHub Actions secrets: ${missing.join(', ')}`);
}

const firebase = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
};

// Angular necesita ambos archivos: environment.ts (el que importa el código)
// y environment.prod.ts (el que lo reemplaza al compilar en producción).
const files = {
  'src/environments/environment.ts': false,
  'src/environments/environment.prod.ts': true,
};

mkdirSync('src/environments', { recursive: true });
for (const [path, production] of Object.entries(files)) {
  writeFileSync(
    path,
    `export const environment = ${JSON.stringify({ production, firebase }, null, 2)};\n`,
  );
}
