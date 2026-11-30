# Métricas del entregable final de CenfoCore

## Propósito y corte

Este registro del curso PSWE-07 de la Universidad CENFOTEC responde a la observación del Avance 2 sobre medir el flujo de desarrollo y respaldar los resultados con evidencia en el repositorio.

**Corte:** `2026-11-29T17:01:46Z`, equivalente al **29/11/2026 a las 11:01:46 en Costa Rica (UTC−6)**. La unidad de análisis es un pull request (PR) académico asociado a un cambio. Se incluyen PR de código y documentación del equipo y se excluye el historial heredado de Jellyfin. El corte comprende ocho PR, seis integrados, dos abiertos (#19 y #20) y cero cerrados sin integrar. [Árbol de master en el SHA 27af27b8070c13d668a550661bd389a98a19cd80](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/tree/27af27b8070c13d668a550661bd389a98a19cd80)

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
4. Mantener una fila por PR. Elegir el issue principal por el alcance declarado y conservar los secundarios. En #14 se usa #9 para la base de edición y se registra #3 como cierre secundario. #16 y #19 corresponden a incrementos distintos de #15. #18 pertenece al entregable final por su alcance aunque el issue #6 conserva el hito del Avance 2.
5. En PR abiertos, registrar antigüedad desde la apertura y desde el issue hasta el corte. La fecha de merge, los lead times finales, PRV y la aprobación previa al merge quedan como `N/A`. En PR cerrados sin merge, registrar el cierre por separado y excluirlos de las medianas de entrega y de la aprobación previa.
6. Registrar `N/A` si un dato falta o no aplica. Usar cero para conteos verificados. Los jobs omitidos, los fallidos y el workflow principal que no se disparó se registran por separado.

### Resultados comparativos

| Indicador | Avance 2 | Entregable final |
|---|---|---|
| PR totales / integrados / abiertos / cerrados sin merge | 2 / 2 / 0 / 0 | 6 / 4 / 2 / 0 |
| PR integrados en la muestra | #7 y #8 | #14, #16, #17 y #18 |
| Mediana LT cambio | 0,7267 h (n=2). Cumple. | 26,2935 h (n=4). Cumple. |
| Mediana LT PR | 32 min 18,5 s (n=2). Cumple. | 1 h 22 min 51,5 s (n=4). Cumple. |
| Mediana TR | N/A (n=0) | 0,7136 h (n=4) |
| Primera revisión dentro de 24 h | N/A. Sin revisiones observadas en los dos PR. | 4/4 observables. #19 y #20 seguían sin revisión. |
| Aprobación previa válida | 0/2 (0 %). Línea base histórica. | 4/4 (100 %). Cumple. |

#### Lead time del entregable final por tipo de PR

| Tipo | PR integrados | Mediana LT cambio | Mediana LT PR |
|---|---|---:|---:|
| Código | #14 y #17 (n=2) | 26,2935 h | 0,6818 h |
| Documentación | #16 y #18 (n=2) | 257,4421 h | 5,0229 h |
| General | #14, #16, #17 y #18 (n=4) | 26,2935 h | 1,3810 h |

La mediana general del LT cambio cumple la meta de 120 h. La de documentación la supera. Cada tipo tiene solo dos PR integrados, y en documentación pesa la antigüedad del issue #6, asociado al PR #18.

La mediana de integración aumentó **50 min 33 s (+156,46 %)** y quedó dentro de la meta. La revisión formal mejora la trazabilidad: las cuatro integraciones del final pueden vincularse con una aprobación previa. Los datos disponibles no permiten atribuir todo el aumento a las revisiones.

El PR #18 tardó **513,1525 h** desde que se abrió #6 y **8,3286 h** desde que se abrió el PR. La diferencia distingue la antigüedad del cambio del tiempo de integración. La muestra es pequeña y los resultados no permiten generalizaciones amplias ni cuantificar cambios en productividad o PCE.

Al corte, el PR #20 estaba abierto. Vitest, TypeScript y el build pasaron, mientras ESLint detectó cinco infracciones. Esta observación corresponde a la ejecución del SHA documentado en el CSV. [Workflow del PR #20 al corte](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46282094878) · [Job de ESLint](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46282094878/job/141406348006)

## Métrica 2 · Tasa de aceptación de escenarios críticos

**TA = escenarios aprobados ÷ escenarios ejecutados × 100.** La meta es aprobar el 100 % de los escenarios críticos y acreditar la ejecución de todos los definidos antes de la demostración.

Se definieron **9 escenarios** y la prueba J6 del 29/11/2026 los ejecutó los 9 contra un servidor Jellyfin 12.4.0 real. La ejecución verificable es **9/9 (100 %)** y la **TA es 100 % (9 ÷ 9)**: cumple la meta. EC-09 cumple con el PR #23, que corrige lo que la primera corrida encontró. Vitest sigue como evidencia automatizada complementaria. [Matriz de escenarios](escenarios.md)

Antes de J6, al corte de las 11:01 del 29/11, la ejecución verificable era 0/9 y la TA N/A.

## Evidencia complementaria

| PR de código | Pruebas Vitest aprobadas | Aporte de pruebas |
|---|---:|---|
| [#8](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/42456913804/job/128658648248) | 172 | José agregó 8 casos. |
| [#14](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46229600667/job/141242231707) | 187 | José agregó 15 casos. |
| [#17](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46236483436/job/141263540798) | 193 | Royner agregó 6 casos. Último PR de código integrado al corte. |
| [#20](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/actions/runs/46282094878/job/141406347980) | 203 | Fabián agregó 10 casos. PR abierto al corte. |

En los ocho PR académicos, José aportó los commits de contenido de #7, #8, #14, #16 y #19. Royner aportó los de #17 y #18, y aprobó #14. Fabián aportó el de #20 y aprobó #16, #17 y #18. Las aprobaciones están enlazadas por fila en el CSV. Los commits de #7 y #8 están asociados a la cuenta personal `jabarcaP` de José. [Historial de PR académicos](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pulls?q=is%3Apr) · [Evidencia del flujo](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/blob/27af27b8070c13d668a550661bd389a98a19cd80/docs/proceso/flujo-desarrollo.md)

## Limitaciones, actualización y referencias

Este registro describe el corte indicado. Los cambios posteriores y los resultados funcionales se incorporarán en una actualización con fecha de corte y SHA explícitos. En cada actualización se recalcularán los indicadores afectados y se conservará la procedencia de cada evidencia.

Al excluir los PR abiertos, las medianas de entrega describen cambios finalizados. Su alcance se limita a los cambios integrados al corte, por lo que pueden diferir del desempeño de todos los cambios iniciados. Los indicadores usan tiempo calendario y carecen del detalle necesario para medir con precisión la productividad o el tiempo efectivo de valor agregado.

Referencias académicas empleadas: Universidad CENFOTEC, *Consigna general de entregables 1, 2 y final del proyecto del curso*, apartado del entregable final; equipo CenfoCore, *Avance Proyecto 2*, sección de métricas; y planes de Fabián, José, Royner y seguimiento del entregable final. [Issue #13](https://github.com/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/issues/13) · [Datos de GitHub](https://api.github.com/repos/jabarcar-cenfotec/pswe07-CenfoCore-Jellyfin-web/pulls?state=all&per_page=100)

Ramírez Cordero, S. (2026). *PSWE-07: Modelado de procesos, VSM, evaluación y medición*. Clase 2, diapositivas 6–9. Universidad CENFOTEC.

**Uso de IA.** ChatGPT apoyó la definición y el análisis de la metodología. Codex extrajo datos de GitHub, calculó los indicadores y preparó los tres documentos. Fabián Montero Madrigal revisó la metodología, los resultados, las limitaciones y el alcance del issue #13, y autorizó la publicación.
