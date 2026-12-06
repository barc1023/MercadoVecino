# Despliegue a Google Play

El workflow `.github/workflows/android.yml` compila el AAB firmado y lo sube al track **internal** de Play Console en cada push a `main` (también se puede lanzar a mano con *Run workflow*). Mientras la ficha de la tienda se termina de configurar, el release queda en estado `draft`; se cambia a `completed` en el workflow cuando el track ya esté publicado.

## Qué hace la pipeline

1. Revisa los secrets disponibles y decide qué puede hacer:
   - **Faltan secrets de compilación** (los `FIREBASE_*`, `GOOGLE_SERVICES_JSON_BASE64` o los del keystore): deja un aviso con la lista de los que faltan y se salta todo lo demás. El job termina en verde.
   - **Están los de compilación pero falta `PLAY_SERVICE_ACCOUNT_JSON`**: compila el AAB firmado y lo publica solo como artifact del run. Sirve para el primer envío manual a Play Console.
   - **Están todos**: compila y sube el AAB al track internal.
2. Instala pnpm, Node 24 y JDK 21, y ejecuta `pnpm install --frozen-lockfile`.
3. Genera `environment.ts` / `environment.prod.ts` con `scripts/create-env.mjs` (mismo script que usa el deploy a Firebase Hosting).
4. `pnpm build` y `cap sync android`.
5. Restaura `google-services.json` y el keystore de firma desde secrets en base64.
6. Calcula `versionCode = github.run_number + VERSION_CODE_OFFSET` (offset fijado en `android.yml`), compila `app-release.aab` con `./gradlew bundleRelease` y lo publica como artifact (7 días de retención).
7. Si existe `PLAY_SERVICE_ACCOUNT_JSON`, sube el AAB a Play.

En local nada de esto aplica: sin las variables de firma, `android/app/build.gradle` compila el release sin firmar igual que antes.

## Secrets requeridos

Configurados en **Settings → Secrets and variables → Actions** del repositorio:

| Secret | De dónde sale |
| --- | --- |
| `FIREBASE_API_KEY` … `FIREBASE_APP_ID` | Firebase Console → Configuración del proyecto → Tu app web (los 6 campos del objeto `firebase` de `environment.example.ts`). |
| `GOOGLE_SERVICES_JSON_BASE64` | El `google-services.json` del proyecto Firebase codificado en base64. |
| `ANDROID_KEYSTORE_BASE64` | El keystore de subida (`.jks`) codificado en base64. |
| `ANDROID_KEYSTORE_PASSWORD` | Contraseña del keystore. |
| `ANDROID_KEY_ALIAS` | Alias de la llave dentro del keystore. |
| `ANDROID_KEY_PASSWORD` | Contraseña de la llave (normalmente la misma que la del keystore). |
| `PLAY_SERVICE_ACCOUNT_JSON` | JSON completo de la cuenta de servicio de Google Cloud con permisos sobre la app en Play Console. Opcional: sin él el workflow igual genera el AAB firmado como artifact. |

## Cómo generarlos

### Keystore de subida (una sola vez, guardarlo a buen recaudo)

```bash
keytool -genkeypair -v -keystore upload.jks -alias upload \
  -keyalg RSA -keysize 2048 -validity 10000
```

Para codificarlo en base64 y pegarlo en el secret:

```bash
# Linux / macOS / Git Bash
base64 -w0 upload.jks > upload.b64

# Windows PowerShell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.jks")) | Set-Content upload.b64
```

Lo mismo se aplica a `google-services.json` para `GOOGLE_SERVICES_JSON_BASE64`.

### Cuenta de servicio de Play

1. En Google Cloud Console, crear una cuenta de servicio en el proyecto enlazado a Play Console y descargar su clave JSON.
2. En Play Console → **Usuarios y permisos**, invitar a la cuenta de servicio con el permiso de administrar versiones.

> **Nota:** para una app recién creada, el **primer** AAB hay que subirlo manualmente en Play Console (crear la ficha, el release internal y subir el `.aab` generado con `./gradlew bundleRelease` o el artifact del workflow). La API de Play no permite crear la primera versión; a partir de ahí el workflow ya puede subir las siguientes.
