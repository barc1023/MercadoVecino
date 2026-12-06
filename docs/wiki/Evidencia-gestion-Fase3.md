# Evidencia de gestión · Fase 3

Esta página reúne referencias verificables de GitHub para el trabajo relacionado con la Fase 3. Los estados de Jira deben contrastarse con el tablero real del equipo; las tablas de `Jira-y-sprints.md` son una guía y no demuestran por sí mismas el estado actual de las historias.

## Jira · Sprint 5

**Pendiente de evidencia del tablero real.** El archivo disponible documenta los Sprints 3 y 4, pero no contiene capturas ni el estado real de las historias del Sprint 5. No se asignan estados ni responsables de Jira sin verificarlos.

Tablero compartido por el equipo: [Jira · proyecto MER, board 2](https://mercadovecino.atlassian.net/jira/software/projects/MER/boards/2?filter=&groupBy=none). La URL requiere una sesión autenticada y no permite confirmar desde aquí las historias o sus estados.

Para completar esta sección, adjuntar capturas legibles que muestren:

1. El tablero del Sprint 5 y sus fechas/estado.
2. Las historias de Fase 3, con clave, responsable y estado visibles.
3. La actividad o historial de las historias relevantes, si se usará como evidencia de participación.

## GitHub · Pull requests y commits

| PR | Trabajo documentado en GitHub | Integración en `main` | Evidencia |
| --- | --- | --- | --- |
| [#19 · Notificaciones push](https://github.com/barc1023/MercadoVecino/pull/19) | Configuración inicial de notificaciones push y permisos. | Merge commit [`0ed6143`](https://github.com/barc1023/MercadoVecino/commit/0ed61432520317d338291685b077f88c537ab4cb); 2 checks pasaron. | [PR #19](https://github.com/barc1023/MercadoVecino/pull/19) |
| [#20 · Foto y animaciones](https://github.com/barc1023/MercadoVecino/pull/20) | Interfaz para foto, pull-to-refresh, skeletons y animación escalonada. | Merge commit [`adf4687`](https://github.com/barc1023/MercadoVecino/commit/adf4687f84c525cc7cafbfb2e589f40e0bac2386); check del PR y CI posterior al merge pasaron. | [PR #20](https://github.com/barc1023/MercadoVecino/pull/20) |
| [#21 · Aviso al cambiar el estado](https://github.com/barc1023/MercadoVecino/pull/21) | Notificador local para avisar cuando cambia el estado del pedido. | Merge commit [`e9dcc08`](https://github.com/barc1023/MercadoVecino/commit/e9dcc088682e9997a8f7371f3cd420ed9bdf9560). | [PR #21](https://github.com/barc1023/MercadoVecino/pull/21) |
| [#23 · Guía de permisos](https://github.com/barc1023/MercadoVecino/pull/23) | Documentación de permisos de cámara y notificaciones. | Merge commit [`19db0b2`](https://github.com/barc1023/MercadoVecino/commit/19db0b27323092f0ae5c8aa4f868a656bca4e29c); check del PR pasó. | [PR #23](https://github.com/barc1023/MercadoVecino/pull/23) |

### Verificación de CI

- En el PR #21, el check de pull request [run #44](https://github.com/barc1023/MercadoVecino/actions/runs/46565611058) pasó. Después del merge, el check de `main` [run #45](https://github.com/barc1023/MercadoVecino/actions/runs/46565782278) falló; no debe presentarse como una ejecución verde.
- La integración de la foto/interfaz del PR #20 tuvo CI exitoso en `main`, [run #50](https://github.com/barc1023/MercadoVecino/actions/runs/47559155916).
- La versión actual de `main` revisada para esta documentación (`33ebf04`) tiene CI exitoso en [run #52](https://github.com/barc1023/MercadoVecino/actions/runs/47561933545).

La descripción del PR #20 indica que, al momento de abrirlo, la subida a Firebase Storage seguía pendiente de conectar. Por tanto, estos enlaces prueban la actividad de GitHub, pero no bastan para afirmar que todos los criterios funcionales de Fase 3 estén completos; eso debe confirmarse contra el código final y las pruebas.

## Capturas para adjuntar

- [ ] Captura del Sprint 5 real en Jira.
- [ ] Captura de las historias de Fase 3 con estados y responsables reales.
- [ ] Captura o enlace visible del historial de PRs en GitHub.
- [ ] Captura del CI exitoso que corresponda a la versión que se entregará.

No se incluye una captura ficticia: cuando se agregue, debe corresponder al tablero y a la versión real del proyecto.
