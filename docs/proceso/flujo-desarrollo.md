# Flujo de desarrollo del equipo

> Repositorio: [pswe07-CenfoCore-Jellyfin-web](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web) · Rama principal: `master`.

## 1. Vista general

```mermaid
flowchart LR
    issue["Issue<br/>(etiqueta + milestone<br/>+ criterios de aceptación)"]
    branch["Rama<br/>feature/N-desc<br/>fix/N-desc · docs/N-desc"]
    commits["Commits<br/>Conventional Commits"]
    pr["Pull Request a master<br/>Closes #N"]
    ci{"CI<br/>GitHub Actions"}
    review["Revisión de otro integrante<br/>(1 aprobación obligatoria)"]
    merge["Merge a master"]
    close["Issue cerrado<br/>automáticamente"]

    issue --> branch --> commits --> pr --> ci
    ci -- "falla" --> commits
    ci -- "pasa" --> review --> merge --> close
```

## 2. Gestión de issues

Todo trabajo nace de un issue. Ningún cambio llega a `master` sin issue asociado.

| Elemento | Valores |
|---|---|
| Etiquetas | `enhancement`, `bug`, `documentation`, `ci`, `testing`, `playlist-sharing` (+ las predeterminadas de GitHub) |
| Milestones | **Entregable 2** (2026-11-09) · **Entregable final** |

Issues del proyecto:

| # | Título | Responsable | Milestone |
|---|---|---|---|
| [#1](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/1) | Mostrar usuarios con acceso a una playlist (solo lectura) | José Abarca | Entregable 2 |
| [#2](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/2) | Gestionar permisos: agregar, cambiar y quitar usuarios (se divide en #9, #10 y #11) | Equipo | Entregable final |
| [#3](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/3) | Pruebas automatizadas del diálogo | José Abarca | Entregable 2 |
| [#4](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/4) | Configurar CI obligatorio en Pull Requests (se resuelve con revisión obligatoria) | José Abarca | Entregable 2 |
| [#5](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/5) | Actualizar diagrama de arquitectura a C4 nivel 2 | José Abarca | Entregable 2 |
| [#6](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/6) | Guía de entorno local con usuarios de prueba | Royner Miranda | Entregable 2 |
| [#9](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/9) | Cliente de API para gestionar permisos de playlist y base de la UI | José Abarca | Entregable final |
| [#10](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/10) | Agregar un usuario a una playlist compartida | Royner Miranda | Entregable final |
| [#11](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/11) | Cambiar el permiso y quitar un usuario de una playlist compartida | Fabián Montero | Entregable final |
| [#12](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/12) | Diagrama de arquitectura actualizado para el Entregable final | José Abarca (reasignado; originalmente Royner Miranda) | Entregable final |
| [#13](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/13) | Métricas del Entregable final en `docs/metricas` | Fabián Montero | Entregable final |
| [#15](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/15) | Evidencia del flujo de desarrollo del Entregable final | José Abarca | Entregable final |
| [#22](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/22) | Mostrar los controles de accesos solo al propietario (hallazgo de la prueba J6) | José Abarca | Entregable final |

Plantilla de cuerpo de issue:

```markdown
## Contexto
Por qué se necesita (enlace a jellyfin-web#4698 si aplica).

## Criterios de aceptación
- [ ] Dado <situación>, cuando <acción>, entonces <resultado observable>.

## Fuera de alcance
- ...
```

## 3. Estrategia de ramificación

Modelo de ramas cortas desde `master` (GitHub Flow).

| Regla | Detalle |
|---|---|
| Nombres | `feature/<issue>-<descripcion>`, `fix/<issue>-<descripcion>`, `docs/<issue>-<descripcion>` (ej. `feature/1-playlist-shares-list`) |
| Commits | [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `test:`, `ci:`, `chore:` |
| PR | Cuerpo con `Closes #N` para cerrar el issue al hacer merge |
| Protección de `master` | Cambios solo vía pull request, con **1 aprobación obligatoria de otro integrante**, también para administradores; sin force push; sin eliminación. Los checks de CI no son obligatorios (ver la nota de la sección 4): el revisor verifica que el CI esté en verde en los PR de código |
| Revisión | El revisor deja un comentario concreto (qué revisó y qué le pareció claro o qué cambiaría) y aprueba o pide cambios. Cualquier integrante distinto del autor puede aprobar |
| Uso de IA | Cada PR declara en su descripción, en la sección "Uso de IA", qué herramienta se usó y qué revisó la persona |

## 4. GitHub Actions (CI)

El repositorio hereda los workflows de Jellyfin Web. En este repositorio se comportan así.

### PR hacia `master`: `.github/workflows/pull_request.yml`

| Job | Workflow reutilizable | Qué ejecuta | ¿Corre aquí? |
|---|---|---|---|
| Build | `__package.yml` | `npm ci` + `npm run build:production`; publica `dist` como artefacto `frontend` | Sí |
| Quality checks: dependencias | `__quality_checks.yml` | `actions/dependency-review-action` (dependencias vulnerables) | Sí |
| Quality checks: matriz | `__quality_checks.yml` | `npm run` de `build:es-check`, `lint` (ESLint), `stylelint`, `build:check` (`tsc --noEmit`) y `test` (Vitest) | Sí |
| CodeQL | `__codeql.yml` | Análisis `javascript-typescript` con consultas `security-and-quality` | Sí |
| Run eslint suggestions | (en línea) | Comenta sugerencias de ESLint en el PR | **No**: condicionado a `github.repository == 'jellyfin/jellyfin-web'` |

Todos los jobs toman la versión de Node de `.nvmrc` (24).

> **Importante:** `pull_request.yml` declara `paths-ignore: '**/*.md'`. Un PR que **solo** cambia archivos Markdown (como los de `docs/`) **no dispara** el CI. Por eso los checks no se marcan como requeridos: esos PR quedarían esperando checks que nunca corren. El issue #4 se cerró con esta decisión y con la revisión obligatoria como control.

### Otros workflows heredados

| Workflow | Disparador | Comportamiento esperado aquí |
|---|---|---|
| `workflow_run.yml` | Al terminar "Pull Request" | `Metadata` usa solo `GITHUB_TOKEN`; `Automation` y `Deploy` requieren secretos de Jellyfin (`JF_BOT_TOKEN`, `CLOUDFLARE_*`) que este repositorio no tiene, por lo que no pueden cumplir su función |
| `push.yml` | Push a `master` (merge) | Repite build, quality checks y CodeQL; el despliegue está condicionado a `jellyfin/jellyfin-web` |
| `project-automation.yml` | Eventos de PR | Condicionado a `jellyfin/jellyfin-web`: se omite |
| `schedule.yml` | Cron diario | Condicionado a repositorios `jellyfin/`: se omite |

Comandos equivalentes en local, antes de abrir el PR:

```bash
npm run lint
npm run build:check
npm test
```

## 5. Estrategia de pruebas

| Nivel | Herramienta / método | Qué cubre | Cuándo |
|---|---|---|---|
| Unitarias y de componentes | Vitest (`npm test`) con mocks de `@jellyfin/sdk` | Renderizado de "Compartido con", estados vacío y error, mapeo de `CanEdit` a lectura / edición | En cada PR (CI) |
| Integración con API | Contra un servidor Jellyfin local ([entorno local](../entorno-local.md)) | Llamadas reales a `/Playlists/{playlistId}/Users` y respuestas del servidor | Antes de cerrar cada issue funcional |
| Funcionales / aceptación por rol | Manual, guiada por los criterios de aceptación | Ver tabla de roles | Antes del merge de #1 y #2 |
| Regresión | Vitest completo + lint + `tsc` en CI | Que no se rompa el editor de playlists ni el resto del cliente | En cada PR y en cada push a `master` |

Escenarios por rol (usuarios del [entorno local](../entorno-local.md)):

| Rol | Usuario de prueba | Resultado esperado |
|---|---|---|
| Propietario | `propietario` | Ve los usuarios con acceso y su permiso; en #2 puede agregar, cambiar y quitar |
| Editor | `editor` (`CanEdit = true`) | Puede editar el contenido de la playlist; no gestiona permisos |
| Lector | `lector` (`CanEdit = false`) | Ve la playlist; no puede modificarla |
| Sin acceso | `sinacceso` | No ve la playlist privada |
| Acceso abierto | cualquier usuario, con `OpenAccess = true` | Ve la playlist aunque no esté en `Shares` |

## 6. Definition of Done

- [ ] El issue tiene criterios de aceptación y todos se cumplen.
- [ ] Rama con nombre según la convención y commits en formato Conventional Commits.
- [ ] PR hacia `master` con `Closes #N` y descripción de cómo probar.
- [ ] CI en verde (build, quality checks, CodeQL) cuando el PR lo dispara.
- [ ] Pruebas Vitest nuevas o actualizadas para el comportamiento agregado.
- [ ] Verificación manual por rol cuando el cambio afecta la interfaz.
- [ ] Textos nuevos de la interfaz agregados a los archivos de traducción.
- [ ] Documentación actualizada si cambia el uso, la arquitectura o el entorno.

## 7. Evidencia

Datos tomados de GitHub; horas en la zona de Costa Rica (UTC−6). Se agrega una fila por cada PR que se integra.

### Configuración del repositorio

| Paso | Evidencia | Responsable | Fecha |
|---|---|---|---|
| Issues, etiquetas y milestones | [Issues](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues) · [milestones](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/milestones) | José Abarca | 08/11/2026 (#1–#6) y 27/11/2026 (#9–#13) |
| Protección de `master` (solo vía PR) | Regla de protección de rama | José Abarca | 08/11/2026 |
| Revisión obligatoria (1 aprobación, también para administradores) | [Issue #4](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/4), cerrado con la decisión | José Abarca | 27/11/2026 |
| Contrato de código para trabajar en paralelo | [Comentario en el issue #9](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/9#issuecomment-7251208138) | José Abarca | 28/11/2026 |

### Flujo de cada pull request

| PR | Issue | Autor | Revisor | Apertura | Revisión aprobada | Merge | CI |
|---|---|---|---|---|---|---|---|
| [#7](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/7) docs: arquitectura, flujo y entorno | #5 | José Abarca | Sin revisión (no era obligatoria) | 08/11 00:54 | — | 08/11 01:29 | No aplica (solo `.md`) |
| [#8](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/8) feat: usuarios con acceso (solo lectura) | #1 | José Abarca | Sin revisión (no era obligatoria) | 08/11 00:59 | — | 08/11 01:29 | [Verde](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/42456913804) |
| [#14](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/14) feat: cliente de API y espacios del editor | #9, #3 | José Abarca | Royner Miranda | 28/11 23:32 | 29/11 00:34 | 29/11 00:35 (Royner Miranda) | [Verde](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46229600667) |
| [#16](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/16) docs: evidencia del flujo | #15 | José Abarca | Fabián Montero | 29/11 00:56 | 29/11 01:20 | 29/11 02:39 (Fabián Montero) | No aplica (solo `.md`) |
| [#17](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/17) feat: agregar usuarios a la playlist | #10 | Royner Miranda | Fabián Montero | 29/11 01:06 | 29/11 01:25 | 29/11 01:25 (Fabián Montero) | [Verde](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46236483436) |
| [#18](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/18) docs: error 500 y alternativa en la guía de entorno | #6 | Royner Miranda | Fabián Montero | 29/11 01:35 | 29/11 02:40 | 29/11 09:54 (José Abarca) | No aplica (solo `.md`) |
| [#19](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/19) docs: PR #16 a #18 en la evidencia del flujo | #15 | José Abarca | Fabián Montero | 29/11 09:55 | 29/11 22:53 | 29/11 22:53 (Fabián Montero) | No aplica (solo `.md`) |
| [#20](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/20) feat: cambiar permiso y quitar acceso | #11 | Fabián Montero | José Abarca | 29/11 10:06 | 29/11 21:12 | 29/11 21:12 (José Abarca) | [Verde](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46288671565) |
| [#21](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/21) docs: métricas del Entregable final | #13 | Fabián Montero | José Abarca | 29/11 11:53 | 29/11 21:12 | 29/11 21:12 (José Abarca) | [Verde](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46292120933) |
| [#23](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/23) fix: controles solo para el propietario | #22 | José Abarca | Fabián Montero | 29/11 21:20 | 29/11 22:55 | 29/11 22:55 (Fabián Montero) | [Verde](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46350166413) |
| [#24](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/24) docs: resultados de la prueba J6 | #13 | José Abarca | Fabián Montero | 29/11 21:58 | 29/11 22:57 | 29/11 22:58 (Fabián Montero) | [Verde](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46355013200) |

Horas en Costa Rica (UTC−6). El PR #25 (diagrama, #12) y el que agrega estas filas se registran en el documento del Entregable final.

Los commits de los PR #7 y #8 aparecen asociados a la cuenta personal de GitHub de José Abarca (`jabarcaP`), porque git estaba configurado con su correo personal; desde el PR #14 se usa la cuenta del curso (`jabarcar-cenfotec`).

### Pruebas manuales por rol

Se registran como comentario con captura en cada PR de código y en la matriz de escenarios de `docs/metricas/` (issue #13). Resultado de la prueba J6 del 29/11: 9 de 9 escenarios aprobados, con comentarios en los PR #17 y #20 ([matriz](../metricas/escenarios.md)).
