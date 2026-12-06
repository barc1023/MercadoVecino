# Jira y sprints

Este es el contenido del tablero de Jira para los sprints 3, 4 y 5. Las historias y estados de Sprint 5 se registran según las capturas compartidas por el equipo.

## Sprint 3 · Autenticación y roles

| Clave | Historia | Responsable | Estado recomendado | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| HU-05 | Como visitante, quiero registrarme para usar la app. | Equipo cliente | Done | Crea una cuenta de Firebase y un perfil cliente en Firestore. |
| HU-06 | Como usuario, quiero iniciar y cerrar sesión. | Equipo cliente | Done | Errores claros; sesión local restaurada y borrada al salir. |
| HU-06a | Como usuario, quiero ver únicamente las opciones de mi rol. | Mi parte | Done | Guards y menú protegen las rutas de cliente y comerciante. |

## Sprint 4 · Pedidos y seguridad

| Clave | Historia | Responsable | Estado recomendado | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| HU-07 | Como cliente, quiero crear un pedido. | Equipo cliente | Done | Se guarda con `ownerUid` y `pending`. |
| HU-08 | Como cliente, quiero ver mis pedidos y el detalle. | Equipo cliente | Done | Solo ve los propios y la lista es en tiempo real. |
| HU-09 | Como comerciante, quiero actualizar el estado. | Mi parte | Done | Solo comerciante puede avanzar el flujo permitido. |
| HU-10 | Como cliente, quiero cancelar un pedido. | Equipo cliente | Done | Confirmación y cancelación lógica solo estando pendiente. |
| HU-11 | Como equipo, queremos proteger y desplegar los datos. | DevOps | Done | Reglas, índice, CI y workflow de Firebase listos. |

## Sprint 5 · Imágenes, notificaciones y experiencia de usuario

Las siguientes historias aparecen bajo la épica `MER-29`. Los estados y responsables reflejan las capturas de Jira proporcionadas por el equipo; los enlaces permiten consultar cada evidencia.

| Clave | Historia | Responsable en Jira | Estado en la captura | Criterios de aceptación / evidencia |
| --- | --- | --- | --- | --- |
| HU-13 (`MER-31`) | Como cliente, quiero recibir un aviso cuando cambie el estado de mi pedido, para enterarme sin abrir la app. | Oliver Sánchez | En revisión | El token del dispositivo se guarda en el perfil; llega un aviso al cambiar el estado; los permisos se solicitan y se manejan si se niegan. [Captura](img/jira/hu-13-notificacion-estado.png) |
| HU-14 (`MER-32`) | Como usuario, quiero una interfaz fluida con animaciones, para una experiencia agradable. | Bryan Rodríguez | Por hacer | Animación con la API de Ionic respetando `prefers-reduced-motion`; pull-to-refresh y esqueletos de carga. [Captura](img/jira/hu-14-interfaz-animaciones.png) |
| HU-15 (`MER-35`) | Como usuario, quiero filtrar mis pedidos por estado, para encontrar lo que busco. | Joao Arafap Dominguez | En revisión | El filtro usa `where`, actualiza la lista y cuenta con el índice compuesto de Firestore. [Captura](img/jira/hu-15-filtros.png) |
| HU-16 (`MER-33`) | Como usuario, quiero mensajes claros al cargar, al no haber datos y al fallar, para saber qué pasa. | Enrique Lozano | Por hacer | Las pantallas contemplan carga, vacío y error; el error muestra un aviso claro con opción de reintentar. [Captura](img/jira/hu-16-estados-carga-error.png) |
| HU-17 (`MER-34`) | Como grupo, queremos documentar la Fase 3 en la wiki, para entregar el Parcial 3. | Sin asignar | Por hacer | La descripción de Jira indica que los seis documentos deben publicarse en la wiki y coincidir con el código. [Captura](img/jira/hu-17-documentacion.png) |

La página [Evidencia de gestión de Fase 3](Evidencia-gestion-Fase3.md) reúne además los enlaces a los PRs y resultados de CI asociados.

## Configuración del tablero

- Tipo de proyecto: Scrum.
- Columnas: **To Do**, **In Progress**, **In Review**, **Done**.
- Definición de terminado: PR aprobado, CI verde, regla o UI probada y documentación wiki actualizada.
- Etiquetas sugeridas: `auth`, `firestore`, `cliente`, `comerciante`, `seguridad`, `docs`, `devops`.

## Evidencias que debe adjuntar el equipo

1. Captura de cada sprint y de las historias en **Done**.
2. Enlaces a los pull requests y commits asociados.
3. Resultado verde de CI.
4. Captura de las pruebas de Firestore Rules Playground.
