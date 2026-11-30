# Escenarios críticos de permisos

**Ejecución J6:** `2026-11-30T03:56Z` (29/11/2026, noche en Costa Rica), por **José Abarca Robles** con apoyo de automatización (Playwright y verificación por API). Servidor Jellyfin 12.4.0 aislado en Docker (`jellyfin/jellyfin:latest`, puerto 8097) con los usuarios `propietario`, `editor`, `lector` y `sinacceso` de la [guía de entorno](../entorno-local.md#2-usuarios-de-prueba). Cliente: `master` con los PR #14, #17 y #20 integrados; EC-09 se ejecutó con la rama del [PR #23](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/23). [Criterios del issue #2](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/2)

**Método:** cada acción se hizo en la interfaz como `propietario` (o como `editor` en EC-09) y el resultado se comprobó por API con la cuenta afectada: si la playlist aparece en su lista, `GET /Playlists/{id}/Items` y un intento de edición `POST /Playlists/{id}` que no cambia datos. Los scripts y las capturas están en [`evidencia-j6/`](evidencia-j6/).

| ID | Escenario | Resultado esperado | Observado | Estado | Evidencia |
|---|---|---|---|---|---|
| EC-01 | Agregar usuario lector | El lector visualiza la playlist con permiso de lectura y carece de permiso de edición. | La fila muestra "lector (Lectura)". Como `lector`: la playlist aparece en su lista, leer 200, editar 403. El propietario no figura en el selector. | Aprobado | [captura](evidencia-j6/ec01-agregar-lector.png) |
| EC-02 | Agregar usuario editor | El editor visualiza la playlist y puede editar su contenido según el permiso. | La fila muestra "editor (Edición)". Como `editor`: la ve, leer 200, editar 204. | Aprobado | [captura](evidencia-j6/ec02-agregar-editor.png) |
| EC-03 | Cambiar lectura a edición | El nuevo permiso persiste y habilita la edición del contenido. | Tras marcar "Puede editar" y reabrir el editor sigue "lector (Edición)". Como `lector`: editar 204. | Aprobado | [captura](evidencia-j6/ec03-lector-a-edicion.png) |
| EC-04 | Cambiar edición a lectura | Persiste el permiso de lectura. El usuario conserva acceso de lectura y pierde el de edición. | Tras desmarcar y reabrir sigue "lector (Lectura)". Como `lector`: leer 200, editar 403. | Aprobado | [captura](evidencia-j6/ec04-lector-a-lectura.png) |
| EC-05 | Revocar acceso | Al confirmar, el usuario pierde acceso a la playlist privada. Al cancelar, el acceso se conserva. | Cancelar: el editor conserva acceso (leer 200). Confirmar: desaparece de la lista; como `editor` la playlist ya no aparece y leer da 404. | Aprobado | [confirmación](evidencia-j6/ec05a-confirmacion.png) · [revocado](evidencia-j6/ec05b-revocado.png) |
| EC-06 | Usuario sin acceso | La playlist privada queda fuera de la vista del usuario sin acceso. | Como `sinacceso`, en todas las corridas: no aparece en su lista, leer 404, editar 404. | Aprobado | Salida de `check.py` |
| EC-07 | Error de guardado | El diálogo muestra un error y conserva la lista anterior. | Con el guardado forzado a responder 500, el diálogo muestra "No se pudieron guardar los cambios…" y el lector sigue en Lectura; en el servidor no cambió nada. | Aprobado | [captura](evidencia-j6/ec07-error-guardado.png) |
| EC-08 | Conservar OpenAccess | Se conserva el acceso público según la configuración de la playlist. | Al compartir "Publica" con `lector`, `OpenAccess` sigue en `true` y `sinacceso` la sigue viendo (leer 200, editar 403). El botón Guardar del diálogo tampoco borra los accesos. | Aprobado | [captura](evidencia-j6/ec08-publica-compartida.png) |
| EC-09 | Gestión exclusiva del propietario | Solo el propietario ve y puede usar los controles de gestión de accesos. | Con `master`, el `editor` veía "No se pudieron cargar los usuarios" (el servidor responde 403 a `GET /Playlists/{id}/Users`). Con el PR #23 la sección queda oculta: 0 controles. | Aprobado con el PR #23 | [captura](evidencia-j6/ec09-editor-sin-controles.png) |

**Resumen:** 9 definidos, 9 ejecutados, 9 aprobados, 0 fallidos. **Ejecución verificable: 9/9 (100 %). TA = 9 ÷ 9 × 100 = 100 %.** EC-09 cumple con el PR #23, que corrige lo observado en la primera corrida. [Definición y meta](README.md#métrica-2--tasa-de-aceptación-de-escenarios-críticos)

## Hallazgos de la prueba

| Hallazgo | Tratamiento |
|---|---|
| El usuario con edición veía un error de carga en la sección de accesos (EC-09). | Corregido en el PR #23: la sección se oculta ante 403. |
| Los botones Quitar acceso, Sí y Cancelar se veían como bloques blancos con texto ilegible. | Corregido en el PR #23 (clase `raised`). Las capturas ya muestran el estilo corregido. |
| El servidor acepta que un usuario con edición reescriba la lista de accesos por API (`POST /Playlists/{id}` respondió 204). | Fuera del alcance del cliente web; queda registrado como riesgo. |

## Cómo repetir la prueba

1. `docker run -d --name jellyfin-e2e -p 8097:8096 -v <dir>/config:/config -v <dir>/cache:/cache -v <dir>/media:/media jellyfin/jellyfin:latest`, con algunos archivos de audio en `<dir>/media/music`.
2. `python evidencia-j6/seed.py`: completa el asistente y crea la biblioteca, los cuatro usuarios y las playlists "Compartida" y "Publica". La contraseña de prueba solo vale para ese contenedor local.
3. `npm start` en el cliente, iniciar sesión como `propietario` en `http://localhost:8080` con `playwright-cli -s=owner` y ejecutar `evidencia-j6/escenarios-propietario.sh`.
4. `python evidencia-j6/check.py Compartida` (o `Publica`) imprime lo que cada cuenta ve y puede hacer.
