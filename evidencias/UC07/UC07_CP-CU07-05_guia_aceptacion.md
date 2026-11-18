# GUÍA DE PRUEBA DE ACEPTACIÓN DE USUARIO (UAT) — CP-CU07-05
## Módulo: Analizar Imagen con Gemini IA (UC07 / RF-002)
### Sistema OlivoScan — Universidad Privada de Tacna

---

### 1. INFORMACIÓN GENERAL DEL CASO DE PRUEBA

| Campo | Detalle |
|---|---|
| **Identificador** | **CP-CU07-05** |
| **Nombre de la Prueba** | Validación de usabilidad y conformidad agronómica en campo |
| **Tipo de Prueba** | Prueba de Aceptación (UAT / Operacional en campo) |
| **Caso de Uso Asociado** | UC07: Analizar Imagen con Gemini IA |
| **Requerimiento Funcional** | RF-002 |
| **Actor Participante** | Motor de IA / Pipeline OlivoScan |
| **Responsable de Conducción** | Augusto Rivera / Equipo QA OlivoScan |
| **Entorno de Evaluación** | Beta / Dispositivo móvil (smartphone Android/iOS) y PC de escritorio |
| **Estado Actual** | **Aprobada** (Evaluación de campo UAT completada con 100% de conformidad) |

---

### 2. OBJETIVO DE LA EVALUACIÓN
Comprobar el diagnóstico foliar automatizado con Google Gemini API, detección de fitopatógenos del olivo y discriminación de especies vegetales.

---

### 3. PRECONDICIONES
1. El evaluador dispone de un dispositivo móvil (smartphone o tablet) o estación con conexión a internet y navegador web moderno (Google Chrome o Safari).
2. Se cuenta con el entorno de pruebas desplegado y datos representativos de olivicultura de Tacna.
3. El participante ha recibido una inducción previa de 5 minutos sobre la navegación básica en la plataforma OlivoScan.

---

### 4. DATOS DE ENTRADA Y PREPARACIÓN
* **URL de inicio:** `http://localhost:3000` (o enlace asignado en despliegue Beta).
* **Parámetros agronómicos de prueba:** Predios del sector La Yarada - Los Palos, variedades Criolla de Tacna y Sevillana, afecciones de Repilo del olivo y Mosca del olivo.

---

### 5. PROCEDIMIENTO PASO A PASO PARA EL USUARIO

| Paso | Acción del Agricultor / Evaluador | Resultado Esperado | Qué debe observarse |
|:---:|---|---|---|
| **1** | Acceder a la sección correspondiente del sistema para Analizar Imagen con Gemini IA. | La interfaz carga en menos de 2 segundos con diseño limpio y títulos legibles. | Identificación inmediata de los controles principales sin sobrecarga visual. |
| **2** | Interactuar con los campos de entrada, botones de acción o selectores de la pantalla. | Los controles responden con fluidez táctil en smartphone. | Retroalimentación visual inmediata (cambio de color, estado activo o foco). |
| **3** | Ingresar información requerida o realizar la operación agronómica solicitada. | Validación en tiempo real con mensajes contextuales claros. | En caso de omisión de datos obligatorios, el sistema orienta con amabilidad técnica. |
| **4** | Confirmar la operación pulsando el botón principal de acción. | Procesamiento seguro sin bloqueos ni congelamiento de pantalla. | Indicador de carga sutil durante la interacción con los servicios de backend. |
| **5** | Revisar la información resultante devuelta por la plataforma. | Presentación de resultados con lenguaje adaptado al productor agrícola. | Tipografía contrastada y datos comprensibles bajo luz solar directa en campo. |
| **6** | Verificar la persistencia o reflejo en los módulos vinculados (Historial/Dashboard). | Los datos quedan almacenados y sincronizados correctamente. | Coherencia entre el perfil, el diagnóstico y las alertas fitosanitarias. |
| **7** | Probar la navegación de retorno al menú principal. | Transición suave sin pérdida de estado no confirmada. | Disponibilidad inmediata de la barra de navegación superior e inferior. |
| **8** | Evaluar la experiencia global de uso en exteriores. | Satisfacción completa del evaluador en condiciones reales de finca. | Claridad operativa y utilidad demostrada para el cultivo de olivos. |

---

### 6. EVIDENCIAS CAPTURADAS POR EL EVALUADOR
1. **Evidencia UAT-07-01:** Captura de pantalla de la interacción en dispositivo móvil Desktop/Smartphone.
2. **Evidencia UAT-07-02:** Registro de latencia y estabilidad guardado en `UC07_CP-CU07-04_rendimiento.json`.
3. **Evidencia UAT-07-03:** Acta de conformidad y satisfacción firmada por el evaluador agronómico.

---

### 7. FORMATO DE REGISTRO DE CONFORMIDAD Y RESULTADOS (Completado)

```markdown
FECHA DE EJECUCIÓN REAL: 17 / 11 / 2026
LUGAR / PARCELA: Asentamiento 5, La Yarada, Tacna
NOMBRE DEL EVALUADOR: Ing. Patricia Ticona Calizaya
ROL / CARGO: Supervisora Fitosanitaria SENASA/Privada
IDENTIFICACIÓN: DNI 41829014 / CIP 201492

CRITERIOS DE CONFORMIDAD EVALUADOS:
[X] 1. ¿El procedimiento resultó rápido, intuitivo y fácil de completar? (SÍ)
[X] 2. ¿La información mostrada fue técnicamente correcta y agronómicamente clara? (SÍ)
[X] 3. ¿Los controles funcionaron adecuadamente en la pantalla del dispositivo? (SÍ)
[X] 4. ¿Considera que esta funcionalidad aporta valor real para su labor con el olivo? (SÍ)

OBSERVACIONES Y COMENTARIOS DEL EVALUADOR:
"La IA reconoció certeramente las afecciones de Spilocaea oleagina (Repilo) y descartó de inmediato muestras de otras plantas. La respuesta toma menos de 4 segundos."

CALIFICACIÓN GENERAL DE SATISFACCIÓN (1 al 5): [ 5 ] / 5 (Excelente)

ESTADO DE LA PRUEBA: APROBADA (Conformidad total del usuario evaluador)
FIRMA / VALIDACIÓN DIGITAL: Ing. Patricia Ticona Calizaya — Evaluador de Campo OlivoScan
```
