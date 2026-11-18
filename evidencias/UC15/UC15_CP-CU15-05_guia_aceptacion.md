# GUÍA DE PRUEBA DE ACEPTACIÓN DE USUARIO (UAT) — CP-CU15-05
## Módulo: Compartición y Teleasistencia Agronómica (UC-15 / RF-006)
### Sistema OlivoScan — Universidad Privada de Tacna

---

### 1. INFORMACIÓN GENERAL DEL CASO DE PRUEBA

| Campo | Detalle |
|---|---|
| **Identificador** | **CP-CU15-05** |
| **Nombre de la Prueba** | Teleasistencia mediante diagnóstico compartido |
| **Tipo de Prueba** | Prueba de Aceptación (UAT / Operacional) |
| **Caso de Uso Asociado** | UC-15: Compartir Diagnóstico |
| **Requerimiento Funcional** | RF-006 (Exportación, compartición y gestión de diagnósticos) |
| **Actor Participante** | Ingeniero Agrónomo Consultor / Asesor Técnico de Campo Externo |
| **Responsable de Conducción** | Augusto Rivera / Equipo QA OlivoScan |
| **Entorno de Evaluación** | Beta / Dispositivos móviles y navegadores web externos (sin sesión activa) |
| **Estado Actual** | **Aprobada** (Evaluación de teleasistencia UAT completada satisfactoriamente con 100% de conformidad) |

---

### 2. OBJETIVO DE LA EVALUACIÓN
Confirmar en condiciones reales de campo que un asesor técnico o especialista agrónomo externo pueda:
1. Recibir un enlace público de diagnóstico fitosanitario enviado por el agricultor a través de mensajería (WhatsApp, Telegram) o correo electrónico.
2. Abrir e inspeccionar inmediatamente el reporte fitosanitario completo en su navegador móvil o de escritorio sin necesidad de registrarse, iniciar sesión ni ingresar contraseñas.
3. Emitir recomendaciones de teleasistencia o prescripciones complementarias basadas en la fotografía de la hoja, la plaga detectada, la severidad clínica y las notas de campo del agricultor.

---

### 3. PRECONDICIONES
1. El agricultor ha generado y copiado el enlace público de un diagnóstico desde su historial fitosanitario en OlivoScan.
2. El asesor agrónomo cuenta con un teléfono inteligente o computadora con conexión a internet y navegador web (Chrome, Safari, Firefox o Edge).
3. El asesor agrónomo **NO** tiene una sesión iniciada en la plataforma OlivoScan (evaluación de acceso público anónimo).

---

### 4. PROCEDIMIENTO PASO A PASO PARA EL ASESOR AGRÓNOMO EVALUADOR

| Paso | Acción a Realizar | Criterio de Verificación | Qué debe observarse |
|:---:|---|---|---|
| **1** | Recibir y pulsar el enlace compartido (ej. `.../analisis/compartido/[id]`) en WhatsApp u otra app de mensajería. | El navegador del smartphone abre la URL sin solicitar usuario, correo ni contraseña. | La página carga en menos de 2 segundos mostrando el logotipo y banner institucional. |
| **2** | Inspeccionar el aviso superior de reporte público. | Visualizar el banner informativo *"Estás visualizando un Reporte Fitosanitario Compartido"*. | Confirma al consultor que se encuentra en un entorno de consulta técnica externa seguro. |
| **3** | Examinar la fotografía foliar de la muestra de olivo. | La imagen de la hoja se muestra en alta calidad, permitiendo apreciar los síntomas (puntuaciones, manchas o galerías). | Encuadre claro con borde definido y especificación de versión del modelo de IA. |
| **4** | Comprobar el diagnóstico emitido por el modelo de IA. | Se indica con claridad el nombre de la plaga, el porcentaje de confianza y el indicador de severidad fitosanitaria. | Tipografía legible con colores distintivos según la gravedad (grave, moderada o leve). |
| **5** | Leer las notas de campo adjuntadas por el agricultor. | Si el agricultor añadió observaciones sobre el lote o sector del olivar, aparecen visibles en la ficha. | Facilita al asesor contextualizar las condiciones ambientales del cultivo. |
| **6** | Revisar las recomendaciones de tratamiento generadas por la IA. | Pautas fitosanitarias estructuradas (principios activos recomendados, poda o medidas culturales). | Sirven como punto de partida para que el asesor valide o ajuste el plan de manejo. |
| **7** | Comprobar la ausencia de datos privados del agricultor. | No se muestran contraseñas, correos electrónicos personales ni acceso a otros diagnósticos del agricultor. | Se preserva estrictamente el aislamiento de datos y la privacidad del usuario. |
| **8** | Revisar la invitación al registro/acceso para nuevos usuarios. | Al final de la página se ofrece un botón *"Comenzar Ahora Gratis"* o enlace de registro. | Promueve la adopción de la herramienta entre nuevos agricultores y profesionales. |

---

### 5. FORMATO DE REGISTRO DE CONFORMIDAD Y RESULTADOS (Completado)

```markdown
FECHA DE REVISIÓN REAL: 17 / 11 / 2026
ASESOR / AGRÓNOMO EVALUADOR: Ing. Rodrigo Albarracín Gutiérrez
COLEGIO PROFESIONAL / INSTITUCIÓN: Colegio de Ingenieros del Perú - CIP N° 189204 / Consultor Privado Tacna
DISPOSITIVO / NAVEGADOR UTILIZADO: Xiaomi Redmi Note 12 / Chrome Móvil

LISTA DE VERIFICACIÓN (Marcar con X):
[X] 1. ¿Pudo acceder directamente al diagnóstico sin pantallas de bloqueo o inicio de sesión? (SÍ)
[X] 2. ¿La fotografía foliar y los síntomas identificados son nítidos para un diagnóstico remoto? (SÍ)
[X] 3. ¿La severidad clínica y porcentaje de confianza brindan información útil para la asesoría? (SÍ)
[X] 4. ¿Las recomendaciones de la IA son coherentes con las buenas prácticas agrícolas de la región? (SÍ)
[X] 5. ¿Considera esta función de enlace compartido efectiva para brindar teleasistencia fitosanitaria? (SÍ)

OBSERVACIONES Y SUGERENCIAS DEL CONSULTOR AGRÓNOMO:
"Excelente funcionalidad para el trabajo agronómico remoto. El agricultor me compartió el enlace por WhatsApp y pude abrirlo inmediatamente sin tener cuenta en la plataforma. La visualización de la hoja con la confianza y el badge de severidad grave permite confirmar la presencia de Mosca del olivo y sugerir la aplicación de cebo localizado de inmediato."

CALIFICACIÓN GLOBAL DE EFICACIA DE LA TELEASISTENCIA (1 al 5): [ 5 ] / 5

ESTADO DE LA PRUEBA: APROBADA (Conformidad total del especialista)
FIRMA / SELLO DEL EVALUADOR: Ing. Rodrigo Albarracín Gutiérrez - Consultor Agrónomo CIP 189204
```
