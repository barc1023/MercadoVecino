# Manual técnico: estados de carga, vacío y error

## Alcance

Esta sección describe cómo se presentan los datos de pedidos en las pantallas de cliente y comerciante:

- **Mis pedidos** (`/orders`): lista los pedidos del cliente autenticado.
- **Gestionar pedidos** (`/manage-orders`): lista los pedidos recibidos por el comerciante.
- **Detalle del pedido** (`/orders/:id`): muestra un pedido específico.

Los datos se leen desde Cloud Firestore mediante `OrderService`. El servicio mantiene las consultas en tiempo real con `onSnapshot` y propaga los errores a la pantalla; la interfaz decide qué mensaje y acción mostrar.

## Modelo de estados

Las pantallas de listas exponen un estado de vista con tres posibilidades: `loading`, `loaded` o `error`. El detalle agrega `empty` para distinguir un pedido inexistente de una consulta que todavía está cargando.

| Estado | Cuándo se presenta | Interfaz |
| --- | --- | --- |
| Carga (`loading`) | Antes de recibir la primera respuesta de Firestore y durante cada reintento. | Las listas muestran tres filas skeleton y “Cargando pedidos…”; el detalle muestra un indicador y “Cargando pedido…”. |
| Datos (`loaded`) | Firestore devuelve uno o más pedidos. | Se muestra la lista o el detalle recibido. Los cambios posteriores siguen actualizándose en tiempo real. |
| Vacío | La lista se recibió correctamente sin pedidos, o el detalle no existe (`null`). | En listas aparece un mensaje vacío; el cliente también puede crear su primer pedido. En detalle se indica que no se encontró y se permite volver a “Mis pedidos”. |
| Error (`error`) | Falla la sesión o la consulta de Firestore. | Se muestra un aviso en español, sin exponer el error técnico, y el botón **Reintentar**. |

Un resultado vacío no se trata como error: significa que la consulta terminó correctamente, pero no encontró pedidos. En cambio, un error de permisos, conexión u otra falla permanece en el estado de error y ofrece reintentar.

## Flujo de datos y recuperación

1. La pantalla inicia una consulta al `OrderService`.
2. Emite `loading` mientras espera la primera respuesta.
3. Si la consulta devuelve datos, emite `loaded`; si no hay resultados, presenta el estado vacío.
4. Si Firestore o la sesión fallan, `catchError` convierte el fallo en el estado `error`. `userMessage` selecciona un texto entendible y usa un mensaje específico de la pantalla como alternativa.
5. Al pulsar **Reintentar**, se incrementa el identificador de solicitud. `switchMap` inicia una nueva consulta y el ciclo vuelve al estado `loading`.

Las pantallas de listas también conservan **deslizar para actualizar**. El refresher dispara una nueva solicitud y se cierra al recibir su resultado o su error; el mensaje de error queda visible si la actualización falla.

## Implementación en el proyecto

- [OrderService](../../src/app/services/order.service.ts): crea las consultas Firestore y propaga los errores de `onSnapshot`.
- [Mis pedidos](../../src/app/pages/orders/orders.page.ts) y [su plantilla](../../src/app/pages/orders/orders.page.html): resuelven la sesión, muestran carga/lista/vacío/error y permiten reintentar.
- [Gestionar pedidos](../../src/app/pages/manage-orders/manage-orders.page.ts) y [su plantilla](../../src/app/pages/manage-orders/manage-orders.page.html): muestran los mismos estados para la consulta del comerciante.
- [Detalle del pedido](../../src/app/pages/orders-detail/orders-detail.page.ts) y [su plantilla](../../src/app/pages/orders-detail/orders-detail.page.html): separan carga, pedido disponible, pedido inexistente y error.
- [userMessage](../../src/app/core/error-message.ts): traduce errores conocidos y devuelve el mensaje alternativo seguro para el usuario.

Los estados de carga se verifican con skeletons en las listas y un indicador en el detalle. El error se presenta en línea con `role="alert"` y un botón para volver a ejecutar la lectura; no se muestra el texto crudo de Firebase.

## Verificación automatizada

Las pruebas de las tres pantallas simulan una falla de lectura, comprueban que aparezca el aviso, activan **Reintentar** y verifican que la nueva consulta pueda resolver al estado vacío:

```powershell
pnpm exec ng test --no-watch --include src/app/pages/orders/orders.page.spec.ts --include src/app/pages/manage-orders/manage-orders.page.spec.ts --include src/app/pages/orders-detail/orders-detail.page.spec.ts
```

La autorización de lectura continúa dependiendo de las reglas de Firestore; reintentar no cambia permisos ni modifica los datos.
