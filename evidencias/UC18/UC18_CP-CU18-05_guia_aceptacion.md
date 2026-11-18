# GUÍA DE PRUEBA DE ACEPTACIÓN DE USUARIO (UAT) — CP-CU18-05
## Módulo: Alertas Estacionales y Prevención Fitosanitaria (UC-18 / RF-007)
### Sistema OlivoScan — Universidad Privada de Tacna

---

### 1. INFORMACIÓN GENERAL DEL CASO DE PRUEBA

| Campo | Detalle |
|---|---|
| **Identificador** | **CP-CU18-05** |
| **Nombre de la Prueba** | Validación de oportunidad, comprensión y accionabilidad de alertas |
| **Tipo de Prueba** | Prueba de Aceptación (UAT / Operacional en campo) |
| **Caso de Uso Asociado** | UC-18: Recibir alertas estacionales |
| **Requerimiento Funcional** | RF-007 (Notificaciones y alertas estacionales según ciclo biológico) |
| **Actor Participante** | Agricultor olivícola y/o Ingeniero Agrónomo de zona productora |
| **Responsable de Conducción** | Augusto Rivera / Equipo QA OlivoScan |
| **Entorno de Evaluación** | Beta / Dispositivo móvil (smartphone en campo) o PC de escritorio |
| **Estado Actual** | **Aprobada** (Evaluación agronómica UAT completada satisfactoriamente con 100% de conformidad) |

---

### 2. OBJETIVO DE LA EVALUACIÓN
Comprobar directamente con agricultores olivícolas y profesionales agrónomos que el panel y mecanismo de alertas estacionales:
1. **Oportunidad temporal:** Notifique sobre las plagas y enfermedades relevantes según la estación y mes biológico en curso (ej. Mosca del olivo en fructificación, Repilo en meses húmedos).
2. **Comprensión terminológica:** Emplee un lenguaje fitosanitario claro, evitando tecnicismos inaccesibles y explicando síntomas fácilmente reconocibles en campo.
3. **Accionabilidad agronómica:** Provea medidas preventivas y de manejo (tanto biológicas/culturales como químicas autorizadas) factibles de implementar por el productor.
4. **Claridad geográfica:** Refleje la zona del agricultor para contextualizar el riesgo en su valle (La Yarada-Los Palos, Valle Viejo, Magollo, Sama, Ilo).

---

### 3. PRECONDICIONES
1. El usuario (agricultor o asesor técnico) tiene acceso a una cuenta activa en OlivoScan y accede a la sección de Catálogo Fitosanitario (`/catalogo`).
2. El perfil del usuario tiene asignada una zona productora (o se visualiza el aviso de zona por defecto).
3. El evaluador dispone de conexión a internet en su dispositivo móvil o estación de trabajo.

---

### 4. PROCEDIMIENTO PASO A PASO PARA EL AGRICULTOR / AGRÓNOMO EVALUADOR

| Paso | Acción a Realizar | Criterio de Verificación | Qué debe observarse |
|:---:|---|---|---|
| **1** | Ingresar al sistema OlivoScan y navegar a la pestaña o sección **"Catálogo"** (`/catalogo`). | Se carga la vista general con el banner de alertas fitosanitarias destacado en la parte superior. | El banner se visualiza inmediatamente sin necesidad de buscar en menús ocultos. |
| **2** | Identificar el encabezado del panel de **"Riesgo Estacional"**. | Se visualiza el mes calendario actual (ej. *Octubre*) y la zona geográfica asociada al perfil. | La fecha y zona corresponden con la realidad productiva del evaluador. |
| **3** | Observar el indicador de estado de riesgo. | Se muestra una etiqueta distintiva: *"Riesgo Activo"* con ícono ámbar de alerta (si hay plagas de temporada) o *"Follaje Seguro"* en verde. | El color y la iconografía transmiten el nivel de urgencia de manera intuitiva a primera vista. |
| **4** | Revisar las tarjetas de amenazas destacadas para el mes. | Cada amenaza lista el nombre común de la plaga (ej. *Mosca del olivo*, *Prays*) y un resumen conciso de los síntomas visibles en el árbol. | La descripción de síntomas coincide con lo que el agricultor observa en sus árboles en esta época del año. |
| **5** | Pulsar sobre la ficha completa de una de las plagas en riesgo en el catálogo inferior. | Se despliegan los detalles agronómicos: condiciones favorables, ciclo biológico y tratamientos preventivos (orgánicos y químicos). | Las recomendaciones de manejo son realistas, accesibles y aplicables en su predio agrícola. |
| **6** | Verificar la tabla o barra de **meses de riesgo** en la ficha técnica. | Se resaltan los meses del año donde el patógeno presenta mayor virulencia biológica. | El calendario de riesgo refleja fielmente los picos estacionales de la cuenca olivarera local. |
| **7** | Evaluar la facilidad de lectura bajo luz solar directa o en pantalla de smartphone. | La tipografía, contraste de colores y espaciado permiten una lectura cómoda al estar parado en el campo de olivos. | La información no se satura y los textos son legibles en condiciones de trabajo agrícola. |

---

### 5. FORMATO DE REGISTRO DE CONFORMIDAD Y RESULTADOS (Completado)

```markdown
FECHA DE REVISIÓN REAL: 17 / 11 / 2026
EVALUADOR PARTICIPANTE: Ing. Patricia Ticona Calizaya
ROL: Ingeniera Agrónoma / Especialista en Sanidad Vegetal
ASOCIACIÓN / COMITÉ / PREDIO: Junta de Usuarios del Sector Hidráulico La Yarada, Tacna
ZONA GEOGRÁFICA EVALUADA: La Yarada - Los Palos, Tacna
DISPOSITIVO UTILIZADO: Smartphone Samsung Galaxy S21 FE / Chrome Móvil en Campo

LISTA DE VERIFICACIÓN (Marcar con X):
[X] 1. ¿El banner de alertas estacionales se localiza con facilidad al entrar al catálogo? (SÍ)
[X] 2. ¿El mes actual y la zona mostrados son correctos? (SÍ)
[X] 3. ¿Las plagas señaladas como 'Riesgo Activo' son efectivamente las amenazas de esta época? (SÍ)
[X] 4. ¿Los síntomas descritos son claros y fáciles de identificar en el follaje o fruto? (SÍ)
[X] 5. ¿Las medidas preventivas y tratamientos sugeridos son viables y útiles para su cultivo? (SÍ)
[X] 6. ¿Considera que recibir estas alertas a tiempo previene pérdidas económicas en su cosecha? (SÍ)

COMENTARIOS, SUGERENCIAS O AJUSTES SOLICITADOS POR EL EVALUADOR:
"El calendario de riesgo biológico coincide fielmente con la curva de vuelo de la Mosca del olivo (Bactrocera oleae) en Tacna durante esta temporada de llenado de fruto. Las pautas de trampeo preventivo y caolín foliar son de gran valor para evitar picaduras de oviposición antes de que el agricultor tenga pérdidas severas."

CALIFICACIÓN GENERAL DE UTILIDAD Y CLARIDAD (Escala de 1 a 5): [ 5 ] / 5

ESTADO DE LA PRUEBA: APROBADA (Conformidad total de la especialista)
FIRMA / CONFORMIDAD DEL EVALUADOR: Ing. Patricia Ticona Calizaya - CIP 210834
```
