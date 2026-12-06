# Evidencia de gestión · Fase 3

Esta página reúne evidencia del Sprint 5 en Jira y referencias verificables de GitHub para el trabajo relacionado con la Fase 3. Los estados que siguen corresponden a las capturas compartidas por el equipo.

## Jira · Sprint 5

Tablero compartido por el equipo: [Jira · proyecto MER, board 2](https://mercadovecino.atlassian.net/jira/software/projects/MER/boards/2?filter=&groupBy=none). Las capturas muestran las historias hijas de la épica `MER-29`; el equipo confirmó que corresponden al Sprint 5.

| Historia | Clave Jira | Estado en la captura | Persona asignada | Captura |
| --- | --- | --- | --- | --- |
| HU-13 · Aviso al cambiar el estado del pedido | `MER-31` | En revisión | Oliver Sánchez | Ver captura abajo |
| HU-14 · Interfaz fluida con animaciones | `MER-32` | Por hacer | Bryan Rodríguez | Ver captura abajo |
| HU-15 · Filtrar pedidos por estado | `MER-35` | En revisión | Joao Arafap Dominguez | Ver captura abajo |
| HU-16 · Estados de carga, vacío y error | `MER-33` | Por hacer | Enrique Lozano | Ver captura abajo |
| HU-17 · Documentación del Parcial 3 | `MER-34` | Por hacer | Sin asignar | Ver captura abajo |

Los estados corresponden al momento de las capturas. En particular, HU-16 aparece como **Por hacer** aunque su implementación ya se integró mediante el PR #26; el equipo debe actualizar Jira cuando corresponda según su flujo de revisión y aceptación.

### Capturas de Jira

#### HU-13 · Aviso al cambiar el estado del pedido (`MER-31`)

![Captura Jira de HU-13, estado En revisión y responsable Oliver Sánchez](img/jira/hu-13-notificacion-estado.png)

#### HU-14 · Interfaz fluida con animaciones (`MER-32`)

![Captura Jira de HU-14, estado Por hacer y responsable Bryan Rodríguez](img/jira/hu-14-interfaz-animaciones.png)

#### HU-15 · Filtrar pedidos por estado (`MER-35`)

![Captura Jira de HU-15, estado En revisión y responsable Joao Arafap Dominguez](img/jira/hu-15-filtros.png)

#### HU-16 · Estados de carga, vacío y error (`MER-33`)

![Captura Jira de HU-16, estado Por hacer y responsable Enrique Lozano](img/jira/hu-16-estados-carga-error.png)

#### HU-17 · Documentación del Parcial 3 (`MER-34`)

![Captura Jira de HU-17, estado Por hacer y sin persona asignada](img/jira/hu-17-documentacion.png)

## GitHub · Pull requests y commits

| PR | Trabajo documentado en GitHub | Integración en `main` | Evidencia |
| --- | --- | --- | --- |
| [#19 · Notificaciones push](https://github.com/barc1023/MercadoVecino/pull/19) | Configuración inicial de notificaciones push y permisos. | Merge commit [`0ed6143`](https://github.com/barc1023/MercadoVecino/commit/0ed61432520317d338291685b077f88c537ab4cb); 2 checks pasaron. | [PR #19](https://github.com/barc1023/MercadoVecino/pull/19) |
| [#20 · Foto y animaciones](https://github.com/barc1023/MercadoVecino/pull/20) | Interfaz para foto, pull-to-refresh, skeletons y animación escalonada. | Merge commit [`adf4687`](https://github.com/barc1023/MercadoVecino/commit/adf4687f84c525cc7cafbfb2e589f40e0bac2386); check del PR y CI posterior al merge pasaron. | [PR #20](https://github.com/barc1023/MercadoVecino/pull/20) |
| [#21 · Aviso al cambiar el estado](https://github.com/barc1023/MercadoVecino/pull/21) | Notificador local para avisar cuando cambia el estado del pedido. | Merge commit [`e9dcc08`](https://github.com/barc1023/MercadoVecino/commit/e9dcc088682e9997a8f7371f3cd420ed9bdf9560). | [PR #21](https://github.com/barc1023/MercadoVecino/pull/21) |
| [#23 · Guía de permisos](https://github.com/barc1023/MercadoVecino/pull/23) | Documentación de permisos de cámara y notificaciones. | Merge commit [`19db0b2`](https://github.com/barc1023/MercadoVecino/commit/19db0b27323092f0ae5c8aa4f868a656bca4e29c); check del PR pasó. | [PR #23](https://github.com/barc1023/MercadoVecino/pull/23) |
| [#26 · Estados de carga, vacío y error](https://github.com/barc1023/MercadoVecino/pull/26) | Estados explícitos para listas y detalle de pedidos, con mensajes y reintento; manual técnico y evidencia de gestión. | Merge commit [`2cf5221`](https://github.com/barc1023/MercadoVecino/commit/2cf52210919ebdc155e7d181a9dc9186cf66826a); check del PR y CI posterior al merge pasaron. | [PR #26](https://github.com/barc1023/MercadoVecino/pull/26) |

### Verificación de CI

- En el PR #21, el check de pull request [run #44](https://github.com/barc1023/MercadoVecino/actions/runs/46565611058) pasó. Después del merge, el check de `main` [run #45](https://github.com/barc1023/MercadoVecino/actions/runs/46565782278) falló; no debe presentarse como una ejecución verde.
- La integración de la foto/interfaz del PR #20 tuvo CI exitoso en `main`, [run #50](https://github.com/barc1023/MercadoVecino/actions/runs/47559155916).
- El PR #26 tuvo CI exitoso en el pull request, [run #55](https://github.com/barc1023/MercadoVecino/actions/runs/47589576460), y después del merge en `main`, [run #56](https://github.com/barc1023/MercadoVecino/actions/runs/47592619428).
- El despliegue web posterior al merge del PR #26 también terminó correctamente en [run #22](https://github.com/barc1023/MercadoVecino/actions/runs/47592619440).

La descripción del PR #20 indica que, al momento de abrirlo, la subida a Firebase Storage seguía pendiente de conectar. Por tanto, estos enlaces prueban la actividad de GitHub, pero no bastan para afirmar que todos los criterios funcionales de Fase 3 estén completos; eso debe confirmarse contra el código final y las pruebas.

## Capturas para adjuntar

- [x] Capturas de las historias del Sprint 5 con claves, estados y asignaciones visibles.
- [x] Enlaces a los PRs y commits de GitHub.
- [x] Enlaces a CI exitoso para el PR #26 y al CI posterior al merge.

Las imágenes originales compartidas por el equipo se guardan en `docs/wiki/img/jira/` y se muestran en esta sección para conservar legible la tabla resumen.
