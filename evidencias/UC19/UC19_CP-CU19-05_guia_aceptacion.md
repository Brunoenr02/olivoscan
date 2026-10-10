# GUÍA DE PRUEBA DE ACEPTACIÓN DE USUARIO (UAT) — CP-CU19-05
## Módulo: Visualización de Métricas y Estadísticas en Dashboard (UC-19 / RF-008)
### Sistema OlivoScan — Universidad Privada de Tacna

---

### 1. INFORMACIÓN GENERAL DEL CASO DE PRUEBA

| Campo | Detalle |
|---|---|
| **Identificador** | **CP-CU19-05** |
| **Nombre de la Prueba** | Validación agronómica y utilidad en toma de decisiones del Dashboard |
| **Tipo de Prueba** | Prueba de Aceptación (UAT / Operacional en campo) |
| **Caso de Uso Asociado** | UC-19: Visualizar métricas en dashboard |
| **Requerimiento Funcional** | RF-008 (Panel de control agronómico con métricas clave y tendencias históricas) |
| **Actor Participante** | Agricultor olivícola y/o Asesor Técnico Agrónomo |
| **Responsable de Conducción** | Augusto Rivera / Equipo QA OlivoScan |
| **Entorno de Evaluación** | Beta / Smartphone Android/iOS en campo o PC de escritorio en oficina técnica |
| **Estado Actual** | **Pendiente de ejecución humana** (Guía lista para sesión de validación agronómica) |

---

### 2. OBJETIVO DE LA EVALUACIÓN
Verificar directamente con productores de olivo y profesionales agronómicos que las métricas, tarjetas resumen y gráficos de tendencias del panel de control:
1. **Claridad diagnóstica:** Permitan conocer de un solo vistazo el estado sanitario general de los olivares monitoreados.
2. **Priorización de riesgos:** Alerten de manera inequívoca sobre parcelas o sectores con patologías moderadas o graves activas en los últimos 30 días.
3. **Tendencias temporales:** Muestren con precisión si las plagas están proliferando o si los tratamientos aplicados están logrando incrementar la proporción de hojas sanas a lo largo de los últimos 6 meses.
4. **Toma de decisiones:** Sirvan como insumo confiable para planificar podas sanitarias, compra de insumos, colocación de trampas y aplicaciones fitosanitarias preventivas.

---

### 3. PRECONDICIONES
1. El agricultor o agrónomo ha iniciado sesión con su cuenta en OlivoScan y se encuentra en la pantalla principal `/dashboard`.
2. La cuenta cuenta con un historial de al menos 10 análisis realizados en fechas recientes para visualizar métricas representativas en el gráfico.
3. El dispositivo cuenta con conectividad a internet para cargar datos consolidados de la API.

---

### 4. PROCEDIMIENTO PASO A PASO PARA EL EVALUADOR

| Paso | Acción a Realizar | Criterio de Verificación | Qué debe observarse |
|:---:|---|---|---|
| **1** | Acceder a la sección principal **"Dashboard"** (`/dashboard`). | Se visualiza la faja superior con saludo personalizado (*"Hola, {Nombre}"*) y el acceso directo a *"Nuevo Análisis"*. | La pantalla carga limpiamente sin parpadeos ni demoras perceptibles. |
| **2** | Revisar la tarjeta **"Análisis Realizados"**. | La cifra refleja el total acumulado de evaluaciones foliares registradas en la cuenta. | El número coincide con el volumen de trabajo registrado por el productor. |
| **3** | Examinar la tarjeta **"Zonas en Riesgo (30d)"**. | Indica el número de detecciones con severidad moderada o grave en los últimos 30 días, con semáforo visual en rojo/verde. | Permite identificar inmediatamente si existe una alerta fitosanitaria reciente que requiera atención urgente en campo. |
| **4** | Observar la tarjeta **"Casos Graves Detectados"**. | Muestra la cantidad de alertas activas de severidad alta con ícono ámbar, o *"Ninguna"* si el cultivo está controlado. | Alerta al agricultor sobre daños avanzados que comprometen la cosecha. |
| **5** | Verificar la tarjeta **"Último Diagnóstico"**. | Indica el nombre de la plaga o *"Hoja Sana"* junto a la fecha resumida de la última muestra subida. | Permite recordar el último lote o árbol inspeccionado sin tener que buscar en el historial completo. |
| **6** | Analizar el gráfico de barras **"Frecuencia de Diagnósticos (Últimos 6 Meses)"**. | Presenta la comparativa visual mes a mes diferenciando barras de *Hojas Sanas* (verde) y *Plagas* (ámbar). | Se entiende con facilidad la tendencia estacional del cultivo y la efectividad de las medidas de control. |
| **7** | Evaluar la visualización en **dispositivo móvil**. | Las 4 tarjetas se ordenan en una columna legible y el gráfico permite desplazamiento táctil si la pantalla es estrecha. | La interfaz se opera cómodamente con una sola mano bajo condiciones de luz solar en el olivar. |

---

### 5. FORMATO DE REGISTRO DE CONFORMIDAD Y RESULTADOS (Para completar tras la sesión)

```markdown
FECHA DE REVISIÓN REAL: [ DD / MM / AAAA ]
EVALUADOR PARTICIPANTE: [ ___________________________ ]
ROL: [ Agricultor Productor / Ingeniero Agrónomo / Administrador de Fundo ]
ASOCIACIÓN / COMITÉ / PREDIO: [ Ej. Asoc. Productores La Yarada - Los Palos ]
DISPOSITIVO UTILIZADO: [ Smartphone Android / iPhone / PC Escritorio ]

LISTA DE VERIFICACIÓN AGRONÓMICA (Marcar con X):
[ ] 1. ¿El total de análisis y las cifras son claras y comprensibles sin necesidad de capacitación previa? (SÍ / NO)
[ ] 2. ¿La tarjeta de 'Zonas en Riesgo (30d)' le ayuda a priorizar qué sectores del fundo requieren inspección urgente? (SÍ / NO)
[ ] 3. ¿Las alertas de 'Casos Graves' destacan adecuadamente las amenazas críticas para el fruto? (SÍ / NO)
[ ] 4. ¿El gráfico de barras de los últimos 6 meses le permite comparar con claridad hojas sanas vs plagas? (SÍ / NO)
[ ] 5. ¿Considera que esta información le ayuda a tomar decisiones oportunas de poda, trampeo o tratamiento fitosanitario? (SÍ / NO)
[ ] 6. ¿La visualización en teléfono móvil es cómoda y legible mientras camina por el campo? (SÍ / NO)

COMENTARIOS, SUGERENCIAS O AJUSTES SOLICITADOS POR EL EVALUADOR:
"____________________________________________________________________
 ____________________________________________________________________"

CALIFICACIÓN GENERAL DE UTILIDAD AGRONÓMICA (Escala de 1 a 5): [   ] / 5

FIRMA / CONFORMIDAD DEL EVALUADOR: _______________________________
```
