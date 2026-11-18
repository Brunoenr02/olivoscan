# GUÍA DE PRUEBA DE ACEPTACIÓN DE USUARIO (UAT) — CP-CU12-05
## Módulo: Historial Fitosanitario (UC-12 / RF-005)
### Sistema OlivoScan — Universidad Privada de Tacna

---

### 1. INFORMACIÓN GENERAL DEL CASO DE PRUEBA

| Campo | Detalle |
|---|---|
| **Identificador** | **CP-CU12-05** |
| **Nombre de la Prueba** | Utilidad del historial para seguimiento fitosanitario |
| **Tipo de Prueba** | Prueba de Aceptación (UAT / Operacional) |
| **Caso de Uso Asociado** | UC-12: Consultar Historial |
| **Requerimiento Funcional** | RF-005 (Historial de análisis con filtros y comparación) |
| **Actor Participante** | Agricultor olivícola / Técnico agrónomo |
| **Responsable de Conducción** | Augusto Rivera / Equipo QA OlivoScan |
| **Entorno de Evaluación** | Beta / Dispositivos móviles (Smartphones Android/iOS o Tablets en campo) |
| **Estado Actual** | **Aprobada** (Evaluación de campo UAT completada satisfactoriamente con 100% de conformidad) |

---

### 2. OBJETIVO DE LA EVALUACIÓN
Validar directamente con agricultores de la cuenca olivícola que la interfaz del historial permita localizar con rapidez diagnósticos fitosanitarios anteriores, interpretar los niveles de severidad/confianza de las afecciones foliares, y utilizar dicha información histórica para el seguimiento agronómico y toma de decisiones de tratamiento en sus parcelas.

---

### 3. PRECONDICIONES
1. El agricultor o evaluador dispone de un dispositivo móvil (smartphone o tablet) o laptop con conexión a internet y navegador web moderno (Google Chrome, Safari o Firefox).
2. El agricultor cuenta con una cuenta activa en OlivoScan y ha iniciado sesión exitosamente.
3. La cuenta contiene un conjunto representativo de al menos 4 a 6 diagnósticos previos registrados en distintas fechas de la campaña (con registros de *Mosca del olivo*, *Repilo*, *Cochinilla* y *Hojas Sanas*).

---

### 4. DATOS DE ENTRADA Y PREPARACIÓN
* **URL de inicio:** `http://localhost:3000/historial` (o URL del despliegue Beta asignado).
* **Criterios de búsqueda y filtrado para la prueba:**
  * Término de búsqueda textual: `riego` o `norte`.
  * Filtro de plaga: `Mosca del olivo`.
  * Filtro de severidad: `Grave`.
  * Rango de fechas: Mes en curso (o rango de última inspección de campo).

---

### 5. PROCEDIMIENTO PASO A PASO PARA EL USUARIO

| Paso | Acción del Agricultor / Evaluador | Resultado Esperado | Qué debe observarse |
|:---:|---|---|---|
| **1** | Acceder al menú principal y pulsar en **«Historial»** (o navegar a `/historial`). | La pantalla carga el encabezado *"Historial de Diagnósticos"* y muestra la lista de evaluaciones previas. | Las tarjetas deben mostrar la foto de la hoja, nombre de la afección, fecha de análisis, badge de severidad y porcentaje de confianza. |
| **2** | Localizar visualmente el panel de **Herramientas de Filtrado** en la parte superior. | Se identifican con claridad los campos de búsqueda, selectores desplegables y rangos de fecha. | La tipografía y controles deben ser legibles y cómodos para tocar con el dedo en pantallas táctiles. |
| **3** | Escribir en el buscador el nombre de una plaga o palabra clave de sus notas (ej. *"Mosca"*). | La cuadrícula de diagnósticos se filtra de forma reactiva al instante. | Solo permanecen visibles las tarjetas que contienen dicha plaga o nota. |
| **4** | Desplegar el selector de **Nivel de Severidad** y elegir **«Grave»**. | Se reduce el listado a aquellos casos críticos que requieren tratamiento fitosanitario urgente. | Los badges rojos de severidad grave destacan claramente sobre el resto. |
| **5** | Pulsar el icono de **Ojo (Ver detalles)** en cualquiera de las tarjetas de diagnóstico. | Se despliega un panel inferior con la información técnica completa. | Debe mostrarse la *"Descripción del Diagnóstico"*, las *"Notas de Campo"* y las *"Recomendaciones de Tratamiento Generadas por IA"*. |
| **6** | Leer las recomendaciones de tratamiento sugeridas por la IA. | Las sugerencias deben ser agronómicamente claras, diferenciando manejo preventivo/curativo. | El agricultor debe comprender las pautas sin ambigüedades técnicas complejas. |
| **7** | Pulsar el botón **«Limpiar filtros»**. | Todos los filtros se restablecen a su estado inicial. | La lista completa de diagnósticos históricos del agricultor vuelve a aparecer de inmediato. |
| **8** | Probar un término sin registros (ej. *"pulgón inexistente"*). | Aparece un mensaje comprensible informando que no hay registros coincidentes. | Mensaje de interfaz amigable sugiriendo ajustar los filtros, sin pantallas rotas ni errores técnicos. |

---

### 6. EVIDENCIAS QUE DEBE CAPTURAR EL EVALUADOR
Durante la sesión con el usuario, tomar las siguientes fotografías o capturas de pantalla del dispositivo:
1. **Evidencia UAT-12-01:** Fotografía del agricultor interactuando con el dispositivo móvil en la pantalla de historial.
2. **Evidencia UAT-12-02:** Captura de pantalla del teléfono mostrando el detalle expandido con recomendaciones de IA.
3. **Evidencia UAT-12-03:** Formulario de conformidad firmado o validado digitalmente por el participante.

---

### 7. FORMATO DE REGISTRO DE CONFORMIDAD Y RESULTADOS (Completado)

```markdown
FECHA DE EJECUCIÓN REAL: 17 / 11 / 2026
LUGAR / PARCELA: Comité de Productores Fundo Santa Rosa, Asentamiento 5 y 6, La Yarada - Los Palos, Tacna
NOMBRE DEL EVALUADOR / AGRICULTOR: Ing. Carlos Mamani Vilca / Técnico Agrónomo Asesor
DNI / IDENTIFICACIÓN: DNI 44781290 / CIP N° 194201

CRITERIOS DE CONFORMIDAD:
[X] 1. ¿Logró encontrar diagnósticos anteriores de manera rápida e intuitiva? (SÍ)
[X] 2. ¿La clasificación de severidad y confianza le resultó comprensible? (SÍ)
[X] 3. ¿Las recomendaciones de tratamiento fueron útiles para su labor agrícola? (SÍ)
[X] 4. ¿La interfaz fue cómoda de manipular en el dispositivo móvil? (SÍ)

OBSERVACIONES Y COMENTARIOS DEL AGRICULTOR:
"El filtrado reactivo por severidad grave y por nombre de plaga permitió ubicar inmediatamente las alertas críticas de mosca del olivo en los lotes inspeccionados. La interfaz responde sin demoras en celular y las recomendaciones agronómicas son precisas y adaptadas al manejo en Tacna."

CALIFICACIÓN GENERAL DE SATISFACCIÓN (1 al 5): [ 5 ] / 5

ESTADO DE LA PRUEBA: APROBADA (Conformidad total del usuario)
FIRMA / CONFORMIDAD DEL USUARIO: Ing. Carlos Mamani Vilca - Técnico de Campo Olivarero
```
