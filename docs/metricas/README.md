# Métricas del entregable final de CenfoCore

## Propósito y corte

Este registro del curso PSWE-07 de la Universidad CENFOTEC responde a la observación del Avance 2 sobre medir el flujo de desarrollo y respaldar los resultados con evidencia en el repositorio.

**Corte final:** `2026-11-30T05:43:41Z`, equivalente al **29/11/2026 a las 23:43:41 en Costa Rica (UTC−6)**. La unidad de análisis es un pull request (PR) académico asociado a un cambio. Se incluyen PR de código y documentación del equipo y se excluye el historial heredado de Jellyfin. El corte comprende **13 PR académicos, todos integrados**, con cero abiertos y cero cerrados sin integrar. El PR que publica esta actualización es posterior al corte y queda fuera de la muestra. [Árbol de master en el SHA aba2792f113c45f14e47e9bd7acdef90203ffb84](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/tree/aba2792f113c45f14e47e9bd7acdef90203ffb84)

## Métrica 1 · Lead time y eficiencia del flujo de desarrollo

El Avance 2 midió el tiempo desde la apertura del PR hasta su merge. El entregable final conserva ese indicador y aplica el enfoque de *Value Stream Mapping* (VSM) para observar por separado la duración desde el registro del cambio, la etapa previa a la primera revisión y el control de aprobación. El CI se registra como evidencia complementaria de calidad.

La fundamentación sigue la clase de Ramírez Cordero (2026, diapositivas 6–9). El lead time mide la duración calendario del flujo y VSM ayuda a ubicar la revisión y la aprobación dentro de ese recorrido para analizar la eficiencia del proceso.

| Indicador | Cálculo | Meta |
|---|---|---|
| Lead time del cambio | Merge − creación del issue principal | Mediana ≤ 120 h calendario |
| Lead time del PR | Merge − apertura del PR | Mediana ≤ 120 h calendario |
| Tiempo hasta primera revisión (TR) | Primera revisión formal de otro integrante − apertura del PR | ≤ 24 h calendario por PR con revisión observable |
| Proporción hasta primera revisión (PRV) | TR ÷ lead time del PR × 100 | Diagnóstico sin umbral |
| Cumplimiento de aprobación previa | PR integrados con aprobación válida previa ÷ total de PR integrados × 100 | 100 % de los PR integrados del entregable final |

Las metas son propuestas académicas para un equipo de tres integrantes con disponibilidad parcial. El tiempo hasta revisión puede incluir ejecución de CI, lectura del código y coordinación. La eficiencia se analiza con intervalos y controles observables. El equipo carece de tiempos efectivos de valor agregado por cambio, por lo que la *Process Cycle Efficiency* (PCE) queda fuera de la medición.

### Fuentes y procedimiento

[prs.csv](prs.csv) conserva las marcas originales en UTC, las cuentas, los SHA, los enlaces de evidencia y los indicadores calculados. El tipo, el periodo y la asociación con issues son clasificaciones del análisis. El estado de integración, las revisiones, los hitos, las fechas y los resultados de CI provienen de GitHub.

Se pueden consultar las fuentes con `curl` sin instalar GitHub CLI. Las respuestas de la API reflejan el momento de la consulta. Para reproducir este corte, se usan los registros históricos del CSV y se comprueban los enlaces de revisión, integración y ejecución guardados allí.

```bash
api='https://api.github.com/repos/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web'
curl -fsSL "$api/pulls?state=all&per_page=100"
curl -fsSL "$api/issues/9"
curl -fsSL "$api/pulls/14"
curl -fsSL "$api/pulls/14/reviews?per_page=100"
curl -fsSL "$api/actions/runs/46229600667/jobs?per_page=100"
```

1. Tomar `created_at` del issue principal y del PR, `merged_at` del PR y `submitted_at` de la primera revisión formal de otro integrante. Los estados `APPROVED`, `CHANGES_REQUESTED` y `COMMENTED` pueden contar para TR si pertenecen a una revisión formal. Excluir comentarios generales, revisiones propias y automatizaciones.
2. Contar como aprobación válida la de otro integrante anterior al merge, aplicable al SHA final del PR y sin descarte observable en GitHub. Conservar la marca de aprobación y el enlace de la revisión.
3. Restar las marcas UTC en segundos. Calcular medianas con segundos sin redondear y dividir entre 3.600 para obtener horas. Para PRV usar los intervalos originales. Si falta alguno o el denominador es cero, registrar `N/A`. El CSV usa UTF-8, enteros sin separador de miles y punto decimal.
4. Mantener una fila por PR. Elegir el issue principal por el alcance declarado y conservar los secundarios. En #14 se usa #9 para la base de edición y se registra #3 como cierre secundario. #16, #19 y #26 corresponden a incrementos distintos de #15. #18 pertenece al entregable final por su alcance aunque el issue #6 conserva el hito del Avance 2. #24 se clasifica como documentación porque publica evidencia de J6 para #13 y referencia al issue funcional #2.
5. En PR abiertos, registrar antigüedad desde la apertura y desde el issue hasta el corte. La fecha de merge, los lead times finales, PRV y la aprobación previa al merge quedan como `N/A`. En PR cerrados sin merge, registrar el cierre por separado y excluirlos de las medianas de entrega y de la aprobación previa.
6. Registrar `N/A` si un dato falta o no aplica. Usar cero para conteos verificados. Los jobs omitidos, los fallidos y el workflow principal que no se disparó se registran por separado.

### Resultados comparativos

El corte preliminar del entregable final se tomó el `2026-11-29T17:01:46Z`. Las columnas preliminar y final cuentan únicamente los PR correspondientes a ese entregable. [CSV histórico del PR #21](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/blob/540f8637abd59de7e5d92d4d2cfc9c97ad46a4fa/docs/metricas/prs.csv)

| Indicador | Avance 2 | Entregable final, corte preliminar | Entregable final, corte final |
|---|---|---|---|
| PR totales / integrados / abiertos / cerrados sin merge | 2 / 2 / 0 / 0 | 6 / 4 / 2 / 0 | 11 / 11 / 0 / 0 |
| PR integrados en la muestra | #7 y #8 | #14, #16, #17 y #18 | #14, #16–#21 y #23–#26 |
| Mediana LT cambio | 0,7267 h (n=2) | 26,2935 h (n=4) | **26,7147 h (n=11)** |
| Mediana LT PR | 32 min 18,5 s (n=2) | 1 h 22 min 51,5 s (n=4) | **1,5719 h (n=11)** |
| Mediana TR | N/A (n=0) | 0,7136 h (n=4) | **1,0303 h (n=11)** |
| Primera revisión dentro de 24 h | N/A (n=0) | 4/4 observables | **11/11** |
| Aprobación previa válida | 0/2 (0 %) | 4/4 (100 %) | **11/11 (100 %)** |
| Ejecución funcional verificable | N/A para J6 | 0/9 (0 %) | **9/9 (100 %)** |
| Tasa de aceptación funcional | N/A para J6 | N/A | **100 % (9/9)** |

#### Lead time del entregable final por tipo de PR

| Tipo | PR integrados al corte final | Mediana LT cambio | Mediana LT PR | Mediana TR |
|---|---|---:|---:|---:|
| Código | #14, #17, #20 y #23 (n=4) | 26,2935 h | 1,3083 h | 1,3000 h |
| Documentación | #16, #18, #19, #21 y #24–#26 (n=7) | 46,4986 h | 1,7172 h | 0,9861 h |
| General | 11 integrados | 26,7147 h | 1,5719 h | 1,0303 h |

Las medianas finales de LT cambio y LT PR cumplen la meta de 120 h en general y por tipo. La mediana de LT PR subió **1 h 02 min 00,5 s (+191,93 %)** frente al Avance 2 y **11 min 27,5 s (+13,83 %)** frente al corte preliminar. Las 11 integraciones finales tienen aprobación previa y primera revisión dentro de 24 h. Los datos disponibles no permiten atribuir el aumento de duración exclusivamente a las revisiones. En #24 se usó la primera revisión humana. El comentario previo del bot queda fuera del TR y del conteo de revisiones formales del equipo.

El PR #18 tardó **513,1525 h** desde que se abrió #6 y **8,3286 h** desde que se abrió el PR. Al crecer la muestra documental de dos a siete PR, su mediana de LT cambio pasó de 257,4421 h a 46,4986 h. La cantidad de observaciones limita las conclusiones sobre el proceso.

En el corte preliminar, #20 estaba abierto y su CI había detectado cinco infracciones de ESLint. Fabián las corrigió en `8a390de1fa`. El CI principal del SHA final pasó y el PR se integró con aprobación previa. El CSV registra ese resultado final. [Fallo histórico de ESLint](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46282094878/job/141406348006) · [Workflow posterior a la corrección](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46288671565)

## Métrica 2 · Tasa de aceptación de escenarios críticos

**TA = escenarios aprobados ÷ escenarios ejecutados × 100.** La meta es aprobar el 100 % de los escenarios críticos y acreditar la ejecución de todos los definidos antes de la demostración.

José ejecutó J6 el 29/11/2026 en Costa Rica contra Jellyfin 12.4.0 aislado en Docker. La ejecución verificable es **9/9 (100 %)** y la **TA es 100 % (9 ÷ 9)**. El resultado cumple la meta para los escenarios documentados. En EC-07 se simuló un error de guardado para comprobar que el diálogo mostrara el mensaje y preservara los permisos.

EC-09 se aprobó sobre la interfaz corregida por #23, que oculta los controles al editor al recibir un 403. Permanece el riesgo de autorización del servidor: José observó que una cuenta con permiso de edición podía modificar la lista de accesos mediante la API. El 100 % corresponde al alcance de las pruebas de aceptación. Vitest aporta evidencia automatizada complementaria. [Matriz de José](escenarios.md) · [Evidencia J6](evidencia-j6/) · [PR #23](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/23)

Antes de J6, al corte de las 11:01 del 29/11, la ejecución verificable era 0/9 y la TA N/A.

## Evidencia complementaria

| PR de código | Pruebas Vitest aprobadas | Aporte de pruebas |
|---|---:|---|
| [#8](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/42456913804/job/128658648248) | 172 | José agregó 8 casos. |
| [#14](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46229600667/job/141242231707) | 187 | José agregó 15 casos. |
| [#17](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46236483436/job/141263540798) | 193 | Royner agregó 6 casos. |
| [#20](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46288671565/job/141427028225) | 203 | Fabián agregó 10 casos. |
| [#23](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46350166413/job/141621615044) | 205 | José agregó 2 casos sobre controles y respuesta 403. |

El CSV distingue el CI principal del SHA final de las automatizaciones auxiliares. #21, #24 y #25 dispararon CI por incluir archivos distintos de Markdown. En #24, el primer workflow falló en ESLint y el segundo pasó tras guardar los fragmentos Playwright como texto. [CI inicial de #24](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46350347432) · [CI final de #24](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46355013200)

| Integrante | PR integrados y commits de contenido | Aprobaciones cruzadas |
|---|---|---|
| José | 9 PR y 12 commits. Vista inicial, API, controles de propietario, J6, arquitectura y evidencia del proceso. | #20 y #21 |
| Royner | 2 PR y 2 commits. Alta de usuarios y guía del error 500. | #14 |
| Fabián | 2 PR y 3 commits. Cambio de permiso, revocación, corrección de ESLint y publicación de métricas. | #16, #17, #18, #19 y #23–#26 |

Las aprobaciones están enlazadas por fila en el CSV. Los commits de #7 y #8 están asociados a la cuenta personal `jabarcaP` de José. Los 11 PR del entregable final incluyen declaración de uso de IA. [Historial de PR académicos](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pulls?q=is%3Apr) · [Evidencia del flujo al corte final](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/blob/aba2792f113c45f14e47e9bd7acdef90203ffb84/docs/proceso/flujo-desarrollo.md)

## Limitaciones, actualización y referencias

Este registro describe el corte final indicado. Cualquier medición posterior requiere su propia fecha de corte y SHA, con los indicadores recalculados y la procedencia de la evidencia.

Al excluir los PR abiertos, las medianas de entrega describen cambios finalizados. Su alcance se limita a los cambios integrados al corte, por lo que pueden diferir del desempeño de todos los cambios iniciados. Los indicadores usan tiempo calendario y carecen del detalle necesario para medir con precisión la productividad o el tiempo efectivo de valor agregado.

Referencias académicas empleadas: Universidad CENFOTEC, *Consigna general de entregables 1, 2 y final del proyecto del curso*, apartado del entregable final; equipo CenfoCore, *Avance Proyecto 2*, sección de métricas; y planes de Fabián, José, Royner y seguimiento del entregable final. [Issue #13](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/13) · [Datos de GitHub](https://api.github.com/repos/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pulls?state=all&per_page=100)

Ramírez Cordero, S. (2026). *PSWE-07: Modelado de procesos, VSM, evaluación y medición*. Clase 2, diapositivas 6–9. Universidad CENFOTEC.

**Uso de IA.** ChatGPT apoyó la definición y el análisis de la metodología. Codex extrajo los datos de GitHub, recalculó y comprobó los indicadores y actualizó este README y el CSV para el cierre. Fabián Montero Madrigal revisó la publicación inicial de #13 y autorizó la publicación del corte final. José Abarca dirigió y revisó la evidencia de J6 con apoyo de Claude Code para la automatización y el registro. [Declaración de J6 en el PR #24](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pull/24)
