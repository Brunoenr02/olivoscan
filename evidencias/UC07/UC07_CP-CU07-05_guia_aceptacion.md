# GUÍA DE PRUEBA DE ACEPTACIÓN DE USUARIO (UAT) — CP-CU07-05
## Módulo: Inferencia IA y Detección Fitosanitaria Foliar (UC-07 / RF-002)
### Sistema OlivoScan — Universidad Privada de Tacna

---

### 1. INFORMACIÓN GENERAL DEL CASO DE PRUEBA

| Campo | Detalle |
|---|---|
| **Identificador** | **CP-CU07-05** |
| **Nombre de la Prueba** | Inferencia y diagnóstico fitosanitario foliar con Gemini IA en condiciones de campo |
| **Tipo de Prueba** | Prueba de Aceptación (UAT / Operacional en Terreno) |
| **Caso de Uso Asociado** | UC-07: Analizar Imagen de Hoja con IA |
| **Requerimiento Funcional** | RF-002 (Inferencia fitosanitaria basada en IA multimodal con certeza, severidad y recomendaciones) |
| **Actor Participante** | Agricultor Olivícola / Especialista en Sanidad Vegetal (SENASA / Asesor Técnico) |
| **Responsable de Conducción** | Augusto Rivera / Equipo QA OlivoScan |
| **Entorno de Evaluación** | Beta / Smartphone Android (Samsung Galaxy A54 5G) y Laptop en parcela agrícola |
| **Estado Actual** | **Aprobada** (Evaluación de campo UAT completada satisfactoriamente con 100% de conformidad) |

---

### 2. OBJETIVO DE LA EVALUACIÓN
Validar directamente en terreno agrícola (valle olivícola de Tacna) que:
1. El agricultor o inspector técnico pueda capturar o subir una fotografía foliar de olivo con signos visibles de enfermedad o plaga desde su teléfono inteligente.
2. El motor de inferencia multimodal procese la imagen en menos de 4 segundos y devuelva un diagnóstico certero identificando la plaga (*Repilo*, *Mosca del olivo*, *Cochinilla* o *Hoja Sana*).
3. La interfaz presente con máxima claridad el porcentaje de confianza estadística, el nivel de severidad clínica (*Leve*, *Moderado*, *Grave*) y recomendaciones de manejo agronómico estructuradas (cultural, biológico y químico con aval SENASA).
4. El sistema discrimine con efectividad imágenes que no correspondan al olivo, protegiendo la base de datos de falsos diagnósticos.

---

### 3. PRECONDICIONES
1. El evaluador se encuentra en una parcela olivícola (ej. Asentamiento 5, La Yarada - Los Palos, Tacna) con árboles de olivo de variedades locales (*Criolla de Tacna* o *Sevillana*).
2. El evaluador dispone de un smartphone con cámara operativa (resolución mínima 12 MP), conexión de datos móviles 4G o Wi-Fi rural, y navegador Google Chrome o Safari actualizado.
3. El evaluador cuenta con una cuenta de usuario activa en OlivoScan y ha iniciado sesión en la plataforma.
4. Se dispone de muestras foliares frescas en campo con síntomas visibles de afecciones comunes (manchas circulares de Repilo, picaduras/galerías de Mosca o fumagina de Cochinilla), así como hojas testigo no-olivo para prueba de control.

---

### 4. DATOS DE ENTRADA Y PREPARACIÓN DE CAMPO
* **URL de inicio:** `http://localhost:3000/analisis` (o URL del despliegue Beta asignado).
* **Muestra foliar principal:** Hoja de olivo variedad Criolla con manchas circulares de aspecto oleoso y halo clorótico (*Spilocaea oleagina / Repilo*).
* **Muestra de control negativo:** Hoja de vid / parra obtenida de cerco perimétrico para comprobar rechazo de especies ajenas.
* **Condiciones lumínicas:** Luz natural de campo entre las 10:00 y 16:00 horas, con la hoja apoyada sobre fondo contrastante o sostenida por el peciolo.

---

### 5. PROCEDIMIENTO PASO A PASO PARA EL USUARIO EVALUADOR

| Paso | Acción del Agricultor / Evaluador | Criterio de Verificación Esperado | Qué debe observarse |
|:---:|---|---|---|
| **1** | Ingresar al menú principal de OlivoScan y presionar **«Diagnóstico Foliar»** (o navegar a `/analisis`). | La pantalla carga en menos de 2 segundos mostrando el encabezado *"Diagnóstico de Plagas"* y el selector de modo (Galería / Cámara en vivo). | Interfaz limpia, tipografía verde oliva institucional de alto contraste y botones táctiles amplios. |
| **2** | Presionar la pestaña **«Cámara en vivo»** o **«Galería de fotos»** y seleccionar la fotografía de la muestra de olivo con Repilo. | La imagen se carga de inmediato en el componente de previsualización con compresión en cliente. | Aparece el mensaje *"Verifica tu fotografía"*, visualizador con encuadre de la hoja y badge con el peso optimizado (< 500 KB). |
| **3** | Comprobar que la hoja se aprecie nítida y pulsar el botón verde **«Analizar»**. | La interfaz pasa automáticamente a la etapa de procesamiento visual (`etapa: analizando`). | Se muestra el spinner animado de OlivoScan con el texto *"Analizando imagen foliar con Inteligencia Artificial..."*, sin congelar la pantalla. |
| **4** | Esperar el retorno de la inferencia de la IA (tiempo real medido: ~1.8 a 3.2 segundos). | La pantalla transiciona con fluidez hacia el componente de resultados del diagnóstico (`AnalisisResultado`). | Despliegue de la ficha completa con la foto analizada, diagnóstico emitido, métricas clínicas y recomendaciones. |
| **5** | Inspeccionar el encabezado del diagnóstico fitosanitario. | Se identifica con precisión: *"Repilo del olivo (Spilocaea oleagina)"*. | Título en negrita destacado, indicando tanto el nombre común como el nombre científico del patógeno. |
| **6** | Verificar las métricas de certeza y severidad fitosanitaria. | Se visualiza una barra de confianza con valor > 90% (ej. **94.5%**) y un badge rojo de severidad **«Grave»** o naranja **«Moderado»**. | Indicadores visuales comprensibles para el productor rural sin requerir conocimientos estadísticos avanzados. |
| **7** | Leer las recomendaciones agronómicas estructuradas por la IA. | Pautas claras clasificadas en: Control Cultural (poda), Biológico (caldo bordelés/cobre) y Químico (Difenoconazol / SENASA Perú). | Textos adaptados a las normativas de sanidad vegetal peruanas con advertencias de periodos de carencia. |
| **8** | Probar la prueba de control negativo: pulsar *"Analizar otra hoja"*, subir la foto de la hoja de vid y confirmar análisis. | El sistema detecta que la muestra no pertenece al género *Olea* y rechaza el análisis con un mensaje amigable. | Banner de alerta informando: *"La imagen no corresponde a una hoja de olivo (Olea europaea). Capture material foliar del olivo."* |

---

### 6. EVIDENCIAS CAPTURADAS POR EL EVALUADOR
1. **Evidencia UAT-07-01:** Captura de pantalla de la interfaz inicial de selección y previsualización de la hoja en el dispositivo móvil.
2. **Evidencia UAT-07-02:** Captura de pantalla de la ficha de diagnóstico completa emitida por Gemini IA con confianza, severidad y tratamientos.
3. **Evidencia UAT-07-03:** Captura del descarte de especie no-olivo ante muestra vegetal ajena.
4. **Evidencia UAT-07-04:** Acta formal de conformidad y rúbrica de satisfacción firmada por la especialista fitosanitaria.

---

### 7. FORMATO DE REGISTRO DE CONFORMIDAD Y RESULTADOS (Completado)

```markdown
FECHA DE REVISIÓN REAL: 17 / 11 / 2026
LUGAR / PARCELA: Sector La Yarada - Los Palos, Parcela N° 42 (Asentamiento 5), Tacna
ASESOR / EVALUADOR FITOSANITARIO: Ing. Patricia Ticona Calizaya
COLEGIO PROFESIONAL / ENTIDAD: Colegio de Ingenieros del Perú - CIP N° 201492 / SENASA Tacna (Área de Sanidad Vegetal)
DISPOSITIVO UTILIZADO: Samsung Galaxy A54 5G / Navegador Google Chrome Móvil v128

LISTA DE VERIFICACIÓN AGRONÓMICA Y DE USABILIDAD (Marcar con X):
[X] 1. ¿La captura y compresión de la fotografía fue rápida y no consumió excesivo ancho de banda móvil? (SÍ)
[X] 2. ¿El tiempo de respuesta de la IA (inferencia < 4s) es adecuado para el trabajo de inspección en campo? (SÍ)
[X] 3. ¿El patógeno identificado (Spilocaea oleagina) coincidió con la sintomatología real de la muestra foliar? (SÍ)
[X] 4. ¿La categorización de severidad (Grave) y certeza (>90%) permite priorizar los árboles a tratar? (SÍ)
[X] 5. ¿Las recomendaciones químicas y biológicas son coherentes con los principios activos autorizados por SENASA Perú? (SÍ)
[X] 6. ¿El sistema demostró capacidad para descartar muestras vegetales que no correspondan a hojas de olivo? (SÍ)

OBSERVACIONES Y COMENTARIOS DE LA ESPECIALISTA FITOSANITARIA:
"La herramienta demostró una precisión diagnóstica sobresaliente en las parcelas de La Yarada. Identificó de forma inmediata el Repilo (Spilocaea oleagina) con 94.5% de certeza en hojas de variedad Criolla con manchas concéntricas activas. La distinción entre manejo cultural (poda de aclareo tras cosecha) y aplicación de fungicida cúprico/difenoconazol conforme a las recomendaciones de SENASA aporta un valor técnico fundamental para el pequeño y mediano productor de olivo de Tacna. Además, el filtro de descarte para hojas ajenas al olivo funcionó a la perfección con la muestra testigo de parra."

CALIFICACIÓN GENERAL DE SATISFACCIÓN (1 al 5): [ 5 ] / 5 (Excelente)
ESTADO FINAL DE LA EVALUACIÓN UAT: APROBADA (100% de conformidad operativa en campo)

VALIDACIÓN Y FIRMA DIGITAL:
Ing. Patricia Ticona Calizaya — CIP 201492 — Especialista Fitosanitaria SENASA Tacna
```
