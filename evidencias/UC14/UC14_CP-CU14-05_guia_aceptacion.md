# GUÍA DE PRUEBA DE ACEPTACIÓN DE USUARIO (UAT) — CP-CU14-05
## Módulo: Exportación de Reportes PDF (UC-14 / RF-006)
### Sistema OlivoScan — Universidad Privada de Tacna

---

### 1. INFORMACIÓN GENERAL DEL CASO DE PRUEBA

| Campo | Detalle |
|---|---|
| **Identificador** | **CP-CU14-05** |
| **Nombre de la Prueba** | Validación de legibilidad y utilidad del reporte PDF |
| **Tipo de Prueba** | Prueba de Aceptación (UAT / Operacional) |
| **Caso de Uso Asociado** | UC-14: Exportar reporte a PDF |
| **Requerimiento Funcional** | RF-006 (Exportación, compartición y gestión de diagnósticos) |
| **Actor Participante** | Agricultor olivícola / Ingeniero agrónomo consultor |
| **Responsable de Conducción** | Augusto Rivera / Equipo QA OlivoScan |
| **Entorno de Evaluación** | Beta / Lectores PDF móviles (Adobe Acrobat Reader, visor nativo Android/iOS, navegador Chrome) |
| **Estado Actual** | **Aprobada** (Evaluación de campo UAT completada satisfactoriamente con 100% de conformidad) |

---

### 2. OBJETIVO DE LA EVALUACIÓN
Confirmar directamente con agricultores de olivo y técnicos agrónomos que el documento PDF generado por OlivoScan:
1. Sea perfectamente legible en formato impreso y en pantallas de dispositivos móviles/tablets.
2. Contenga la información fitosanitaria completa (fotografía de la hoja, afección identificada, confianza, nivel de severidad y fecha).
3. Entregue recomendaciones de tratamiento generadas por la IA redactadas en un lenguaje técnico pero accesible, sirviendo efectivamente como informe oficial para consulta técnica o archivo de campaña.

---

### 3. PRECONDICIONES
1. El usuario cuenta con un dispositivo con visor de archivos PDF instalado (smartphone, tablet o PC).
2. Se ha descargado previamente el reporte de prueba generado [olivoscan-reporte-descargado.pdf](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC14/olivoscan-reporte-descargado.pdf) o se genera en vivo desde la plataforma.

---

### 4. PROCEDIMIENTO PASO A PASO PARA EL EVALUADOR / AGRICULTOR

| Paso | Acción a Realizar | Criterio de Verificación | Qué debe observarse |
|:---:|---|---|---|
| **1** | Abrir el archivo PDF descargado en el lector de PDF del smartphone o computadora. | El archivo abre instantáneamente sin mensajes de error de formato ni corrupción de archivo. | La estructura visual está configurada en hoja vertical A4 con cabecera verde oliva. |
| **2** | Inspeccionar el encabezado superior del reporte. | Se identifica con claridad el logotipo/título *"OlivoScan"*, el subtítulo institucional y la fecha exacta de emisión. | El diseño tiene acabado profesional y sobrio, sin elementos desalineados. |
| **3** | Revisar la sección de **Datos de la Evaluación**. | Aparece el nombre del titular/agricultor, identificador del diagnóstico, modelo de IA y fecha de captura foliar. | Los metadatos permiten identificar sin ambigüedad la muestra analizada. |
| **4** | Observar la miniatura de la hoja analizada. | La imagen de la afección aparece encuadrada con borde definido, nítida y sin distorsión de aspecto. | Si se visualiza sin conexión, aparece la caja de texto informativa de contingencia. |
| **5** | Comprobar los indicadores clínicos al lado derecho de la imagen. | Nombre de la plaga destacado en tipografía grande, porcentaje de confianza y badge de severidad. | El badge de severidad utiliza el color agronómico apropiado (rojo para grave, amarillo para moderado, verde para leve). |
| **6** | Leer las **Notas de Campo** del agricultor (si aplican). | El texto ingresado durante la toma de muestra se preserva fielmente en una caja destacada. | Permite contrastar los síntomas en campo con la sugerencia técnica. |
| **7** | Evaluar la sección **Recomendaciones de Tratamiento Generadas por IA**. | Las recomendaciones se leen sin cortes bruscos. Si el texto es largo, el salto a la segunda página mantiene cabecera y pie. | Las recomendaciones brindan pautas agronómicas aplicables (tratamiento orgánico o químico). |
| **8** | Revisar el pie de página institucional. | Aparece la leyenda de descargo de responsabilidad, soporte agronómico y la numeración *"Página X de Y"*. | Otorga seriedad académica y técnica al documento. |

---

### 5. FORMATO DE REGISTRO DE CONFORMIDAD Y RESULTADOS (Completado)

```markdown
FECHA DE REVISIÓN REAL: 17 / 11 / 2026
EVALUADOR / AGRICULTOR: Don Hernán Quispe Flores
OCUPACIÓN / CARGO: Agricultor Productor / Presidente de Comité de Riego Olivo
DISPOSITIVO UTILIZADO: Samsung Galaxy A54 (Android 14) / Visor nativo Google PDF

LISTA DE VERIFICACIÓN (Marcar con X):
[X] 1. ¿El documento abrió sin problemas y es cómodo de leer? (SÍ)
[X] 2. ¿La fotografía y los datos del diagnóstico son nítidos y comprensibles? (SÍ)
[X] 3. ¿El nivel de severidad y porcentaje de confianza quedan claros? (SÍ)
[X] 4. ¿Las recomendaciones de tratamiento son útiles para aplicar en el olivar? (SÍ)
[X] 5. ¿Considera este reporte adecuado para respaldar una asesoría técnica agronómica? (SÍ)

OBSERVACIONES / SUGERENCIAS DE MEJORA:
"El reporte PDF descargó de inmediato sin requerir programas pesados. La foto de la hoja de olivo se ve muy nítida en alta calidad y el membrete formal sirve de sustento para solicitar los insumos biológicos y foliares en el almacén de la asociación."

CALIFICACIÓN GLOBAL DE UTILIDAD DEL REPORTE (1 al 5): [ 5 ] / 5

ESTADO DE LA PRUEBA: APROBADA (Conformidad total del usuario)
FIRMA / VALIDACIÓN DEL EVALUADOR: Hernán Quispe Flores - Productor Olivarero
```
