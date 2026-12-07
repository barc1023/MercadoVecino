# Guía de permisos: cámara y notificaciones

Explica qué permisos usa MercadoVecino en Android, cuándo se piden y qué pasa si se niegan.

## Resumen

| Función | Permiso | Cuándo se pide | Si se niega | Estado |
|---|---|---|---|---|
| Notificaciones (HU-13) | Notificaciones | Al iniciar sesión, registrarse o abrir la app con sesión iniciada | La app funciona, pero no llegan avisos | En `main` |
| Foto del producto (HU-12) | Ninguno declarado por la app | Al pulsar **Adjuntar foto** se abre la cámara o la galería | El pedido se puede crear sin foto | En la rama `feature/fase3-foto-animaciones` |

## Notificaciones

### Cómo funciona

1. La app comprueba si ya tiene el permiso.
2. Si no lo tiene y Android permite preguntar, muestra la ventana del sistema.
3. Si se acepta, el teléfono guarda su token en `users/{uid}/notificationTokens`.
4. Si se niega, no se registra el teléfono y aparece este mensaje durante 4 segundos:

> Sin permiso de notificaciones no recibirás avisos. Puedes activarlo en los ajustes del teléfono.

5. Al cerrar sesión, la app borra el token de ese teléfono (requiere conexión).

Android 13 o superior pide este permiso con una ventana. En versiones anteriores las notificaciones vienen activadas, aunque se pueden desactivar en los ajustes. En el navegador la app no pide este permiso ni recibe estos avisos.

Android puede dejar de mostrar la ventana después de varias negativas. En ese caso hay que activar el permiso desde los ajustes.

### Cómo activarlo después

1. Abre **Ajustes** en el teléfono.
2. Entra en **Aplicaciones**.
3. Elige **mercadovecino**.
4. Entra en **Notificaciones** y actívalas.
5. En la app, cierra sesión y vuelve a entrar.

Los nombres de los menús pueden cambiar según el teléfono.

### Requisito para recibir avisos

El notificador (`tools/notifier`) debe estar encendido en una computadora con internet. Necesita el archivo `serviceAccountKey.json`, que es privado y **no se sube al repositorio**.

## Cámara y galería

Esta parte describe el código de la rama `feature/fase3-foto-animaciones`. Todavía no está en `main`.

### Cómo funciona

1. En **Nuevo pedido**, pulsa **Adjuntar foto**.
2. Elige tomar una foto o usar una de la galería.
3. La app muestra una vista previa. **Quitar foto** la elimina.

La app no declara el permiso `CAMERA` en `AndroidManifest.xml` ni guarda las fotos en la galería, por lo que no necesita permisos de almacenamiento. No se debe añadir `CAMERA` sin necesidad.

### Mensajes

| Situación | Mensaje |
|---|---|
| Se cancela | No se agregó la foto. |
| No se puede obtener la foto | No se pudo obtener la foto. Revisa el permiso de cámara y vuelve a intentar. |
| No se puede leer la foto | No se pudo leer la foto. Intenta con otra. |

**Dónde se guarda la foto:** el proyecto está en el plan Spark, sin Cloud Storage, así que la foto se comprime a JPEG (máx. 800 px, ~250 KB) con `compressImage` y se guarda como data URL en el campo `imageUrl` del propio documento del pedido. Se muestra en el detalle del pedido.

## Pruebas

### Notificaciones (probadas en un teléfono el 30 de noviembre de 2026)

| Prueba | Resultado |
|---|---|
| Aviso con la app abierta | Correcto |
| Aviso con la app cerrada desde recientes | Correcto |
| Tocar el aviso abre el pedido | Correcto |
| Cerrar sesión borra el token | Correcto |
| Negar el permiso muestra el mensaje y la app sigue funcionando | Correcto en el segundo intento; en el primero no se observó el mensaje |

### Cámara (pendientes)

| Prueba | Resultado |
|---|---|
| Tomar una foto y ver la vista previa | Pendiente |
| Elegir una foto de la galería | Pendiente |
| Cancelar y crear el pedido sin foto | Pendiente |
