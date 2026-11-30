# C4 — Nivel 3: Componentes de "Compartido con" (Jellyfin Web)

> Alcance: componentes del contenedor **Jellyfin Web** que permiten ver y gestionar con quién se comparte una playlist.
> Nivel anterior: [C4 nivel 2 — Contenedores](c4-nivel2-contenedores.md).
> Estado al Entregable final: **implementado e integrado** = issues [#1](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/1) y [#2](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/2), con los PR #8, #14, #17, #20 y #23.

```mermaid
flowchart TB
    owner["<b>Propietario</b><br/>[Persona]<br/>Gestiona los accesos"]
    shared["<b>Usuario compartido</b><br/>[Persona]<br/>Lector o editor"]

    subgraph web["Jellyfin Web [Contenedor: SPA]"]
        editor["<b>Editor de playlist</b><br/>[Componente: TypeScript]<br/>playlisteditor.ts<br/>Diálogo de edición; aloja la sección"]
        shares["<b>Sección Compartido con</b><br/>[Componente: TypeScript]<br/>playlistShares.ts<br/>Carga, muestra y guarda la lista completa;<br/>decide si el usuario puede gestionarla"]
        add["<b>Formulario de alta</b><br/>[Componente: TypeScript]<br/>playlistShareAdd.ts<br/>Selector de usuario + permiso;<br/>guarda con ctx.save()"]
        row["<b>Acciones por fila</b><br/>[Componente: TypeScript]<br/>playlistShareRowActions.ts<br/>Cambiar permiso y quitar con confirmación;<br/>guarda con ctx.save()"]
        playlistApi["<b>Playlist API</b><br/>[Componente: @jellyfin/sdk]<br/>getPlaylistUsers, updatePlaylist"]
        userApi["<b>User API</b><br/>[Componente: @jellyfin/sdk]<br/>getUsers"]
    end

    server["<b>Jellyfin Server</b><br/>[Contenedor: API REST]<br/>Aplica OwnerUserId, Shares y OpenAccess"]

    owner -- "Abre Editar playlist" --> editor
    shared -- "Abre Editar playlist<br/>(si puede editar)" --> editor
    editor -- "renderPlaylistShares()" --> shares
    shares -- "Solo al propietario" --> add
    shares -- "Solo al propietario" --> row
    shares -- "GET /Playlists/{id}/Users<br/>POST /Playlists/{id} con Users[]" --> playlistApi
    shares -- "Nombres y candidatos" --> userApi
    playlistApi -- "[HTTPS/JSON]" --> server
    userApi -- "[HTTPS/JSON]" --> server

    classDef person fill:#08427b,stroke:#052e56,color:#fff
    classDef existing fill:#1168bd,stroke:#0b4884,color:#fff
    classDef added fill:#2e7d32,stroke:#1b5e20,color:#fff
    classDef external fill:#999999,stroke:#6b6b6b,color:#fff
    class owner,shared person
    class editor,playlistApi,userApi existing
    class shares,add,row added
    class server external
```

Versión en imagen para el PDF: [img/c4-nivel3-componentes.png](img/c4-nivel3-componentes.png).

**Verde** = componente creado por el proyecto; **azul** = existente (el editor se extendió con la sección); **gris** = sin cambios.

## Responsabilidades

| Componente | Archivo | Responsabilidad | PR |
|---|---|---|---|
| Sección Compartido con | `playlistShares.ts` | `fetchPlaylistShares`, `savePlaylistShares`, `fetchShareCandidates`, `canManagePlaylistShares`, `renderPlaylistShares`. Guarda siempre la **lista completa** y vuelve a dibujar la sección con el estado del servidor. | #8, #14, #23 |
| Formulario de alta | `playlistShareAdd.ts` | Ofrece los usuarios que aún no tienen acceso (sin el propietario) y el permiso lectura/edición. | #17 |
| Acciones por fila | `playlistShareRowActions.ts` | Casilla "Puede editar" y "Quitar acceso" con confirmación; bloquea los controles mientras guarda. | #20, #23 |
| Editor de playlist | `playlisteditor.ts` | Crea la sección y le pasa la API, la playlist y el usuario actual. | #8, #14 |

Los tres componentes nuevos se comunican solo a través de `ShareEditorContext` (`shares`, `save()`), definido en `playlistShares.ts` (PR #14). Así Royner (#17) y Fabián (#20) programaron en paralelo sobre la misma interfaz.

## Decisiones de diseño

| Decisión | Motivo |
|---|---|
| Guardar con `POST /Playlists/{id}` (`updatePlaylist`) enviando `Users[]` completo, no `POST /Playlists/{id}/Users/{userId}`. | El endpoint por usuario responde **500** cuando la playlist todavía no tiene usuarios (ver [guía de entorno](../entorno-local.md#error-500-al-compartir-una-playlist-por-usuario)). La lista completa funciona siempre y cubre alta, cambio y baja con una sola operación. |
| `save()` nunca rechaza: ante un error muestra un mensaje y conserva la lista anterior. | El diálogo sigue usable (escenario EC-07). |
| Solo el propietario ve los controles. | El propietario nunca figura en `Shares`. Además, el servidor responde **403** a `GET /Playlists/{id}/Users` para cualquier otro usuario; en ese caso la sección se oculta (EC-09, PR #23). |
| `OpenAccess` no se envía al guardar los accesos. | El servidor lo conserva; compartir no vuelve privada una playlist pública (EC-08). |

**Riesgo conocido del servidor:** un usuario con permiso de edición puede reescribir la lista de accesos llamando directamente a `POST /Playlists/{id}` (respondió 204 en la prueba J6). La interfaz no se lo ofrece, pero la protección real depende del servidor, que está fuera del alcance del proyecto.

## Secuencia: el propietario cambia un permiso (#2)

```mermaid
sequenceDiagram
    actor U as Propietario
    participant R as Acciones por fila
    participant S as Sección Compartido con
    participant P as PlaylistApi (SDK)
    participant J as Jellyfin Server

    U->>R: Marca "Puede editar" en un usuario
    R->>R: Deshabilita los controles
    R->>S: ctx.save(lista con el permiso cambiado)
    S->>P: updatePlaylist(playlistId, Users[] completo)
    P->>J: POST /Playlists/{playlistId}
    alt Guardado correcto
        J-->>P: 204
        S->>P: getPlaylistUsers(playlistId)
        P->>J: GET /Playlists/{playlistId}/Users
        J-->>P: PlaylistUserPermissions[]
        S-->>U: Sección redibujada con el permiso nuevo
    else Error del servidor
        J-->>P: 4xx / 5xx
        S-->>U: Mensaje de error y lista anterior
    end
```

Versión en imagen: [img/c4-nivel3-secuencia-cambio-permiso.png](img/c4-nivel3-secuencia-cambio-permiso.png).

Agregar (formulario de alta) y quitar (acciones por fila, tras confirmar) siguen la misma secuencia; solo cambia la lista que se envía.

## Endpoints usados

| Método SDK | HTTP | Uso |
|---|---|---|
| `PlaylistApi.getPlaylist` | `GET /Playlists/{playlistId}` | Datos de la playlist (`OpenAccess`) que ya usaba el editor. |
| `PlaylistApi.getPlaylistUsers` | `GET /Playlists/{playlistId}/Users` | Lista de accesos (`UserId`, `CanEdit`). Solo el propietario la obtiene; los demás reciben 403. |
| `PlaylistApi.updatePlaylist` | `POST /Playlists/{playlistId}` | Reemplaza los accesos con `UpdatePlaylistDto.Users`. |
| `UserApi.getUsers` | `GET /Users` | Nombres de los usuarios con acceso y candidatos del formulario de alta. |

Verificación: Vitest en cada PR (41 pruebas del editor de playlist) y prueba manual J6 con 9/9 escenarios aprobados ([matriz](../metricas/escenarios.md)).
