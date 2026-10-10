# GUÍA DE PRUEBA DE ACEPTACIÓN DE USUARIO (UAT) — CP-CU16-05
## Módulo: Eliminación Segura de Registros (UC-16 / RF-006)
### Sistema OlivoScan — Universidad Privada de Tacna

---

### 1. INFORMACIÓN GENERAL DEL CASO DE PRUEBA

| Campo | Detalle |
|---|---|
| **Identificador** | **CP-CU16-05** |
| **Nombre de la Prueba** | Validación de seguridad y claridad al eliminar |
| **Tipo de Prueba** | Prueba de Aceptación (UAT / Operacional) |
| **Caso de Uso Asociado** | UC-16: Eliminar registro |
| **Requerimiento Funcional** | RF-006 (Exportación, compartición y gestión de diagnósticos) |
| **Actor Participante** | Agricultor olivícola titular de la cuenta |
| **Responsable de Conducción** | Augusto Rivera / Equipo QA OlivoScan |
| **Entorno de Evaluación** | Beta / Dispositivo móvil (smartphone) o PC de escritorio |
| **Estado Actual** | **Pendiente de ejecución humana** (Guía lista para sesión de campo con agricultor) |

---

### 2. OBJETIVO DE LA EVALUACIÓN
Confirmar directamente con agricultores de olivo que el mecanismo de eliminación de diagnósticos foliares:
1. Prevenga la pérdida accidental de información agronómica valiosa mediante un diálogo de confirmación explícito y destacado.
2. Comunique con total claridad el carácter irreversible de la operación antes de ejecutar el borrado.
3. Permita abortar o cancelar la acción en cualquier momento sin alterar el estado de sus registros.
4. Retire de forma definitiva el diagnóstico visualizado únicamente cuando el agricultor confirme la orden de borrado de forma consciente.

---

### 3. PRECONDICIONES
1. El agricultor ha iniciado sesión en OlivoScan y se encuentra en la pantalla de `/historial`.
2. Existen al menos dos diagnósticos registrados previamente en su cuenta (uno para prueba de cancelación y otro para borrado efectivo).

---

### 4. PROCEDIMIENTO PASO A PASO PARA EL AGRICULTOR EVALUADOR

| Paso | Acción a Realizar | Criterio de Verificación | Qué debe observarse |
|:---:|---|---|---|
| **1** | En el listado de diagnósticos, ubicar la tarjeta del análisis que se desea evaluar y pulsar el botón con ícono de papelera (*"Eliminar del historial"*). | Se bloquea la pantalla de fondo y aparece un cuadro emergente (modal) centrado. | El fondo se oscurece ligeramente para centrar la atención en la advertencia de seguridad. |
| **2** | Leer el título y contenido del cuadro de advertencia. | El título indica claramente *"¿Eliminar Diagnóstico?"* y el texto advierte *"Esta acción no se puede deshacer"*. | El mensaje es conciso, directo y fácil de comprender para un usuario de campo. |
| **3** | Evaluar las opciones disponibles en el diálogo. | Se muestran claramente dos botones diferenciados: uno neutro de *"Cancelar"* y uno destacado en rojo de *"Eliminar"*. | El contraste visual previene pulsar el botón de eliminación por error. |
| **4** | Pulsar el botón **"Cancelar"**. | El modal se cierra instantáneamente. | La tarjeta del diagnóstico sigue presente en la lista, sin modificaciones ni recargas molestas. |
| **5** | Pulsar nuevamente el botón de papelera sobre la misma tarjeta. | El diálogo de confirmación vuelve a desplegarse con la advertencia íntegra. | Comprueba que cancelar no bloquea la posibilidad de volver a intentar la eliminación. |
| **6** | Pulsar el botón rojo **"Eliminar"**. | El diálogo se cierra y el registro seleccionado desaparece de la vista. | La lista se actualiza suavemente sin parpadeos ni pérdida de la posición de lectura. |
| **7** | Recargar la página del historial (F5 o deslizar hacia abajo). | El registro eliminado ya no aparece en el listado. | Confirma que la eliminación se persistió correctamente en la base de datos y no fue un cambio superficial. |

---

### 5. FORMATO DE REGISTRO DE CONFORMIDAD Y RESULTADOS (Para completar tras la sesión)

```markdown
FECHA DE REVISIÓN REAL: [ DD / MM / AAAA ]
AGRICULTOR EVALUADOR: [ ___________________________ ]
COMITÉ / ASOCIACIÓN OLIVÍCOLA: [ Ej. Asoc. Productores La Yarada - Los Palos ]
DISPOSITIVO UTILIZADO: [ Smartphone Android / iPhone / PC ]

LISTA DE VERIFICACIÓN (Marcar con X):
[ ] 1. ¿El diálogo de advertencia apareció claramente al pulsar eliminar? (SÍ / NO)
[ ] 2. ¿El mensaje de que la acción es irreversible se entiende sin dudas? (SÍ / NO)
[ ] 3. ¿El botón "Cancelar" funcionó de forma segura manteniendo su registro intacto? (SÍ / NO)
[ ] 4. ¿Al confirmar la eliminación el registro desapareció de forma definitiva? (SÍ / NO)
[ ] 5. ¿Considera que el sistema protege adecuadamente contra borrados accidentales? (SÍ / NO)

OBSERVACIONES Y COMENTARIOS DEL AGRICULTOR:
"____________________________________________________________________"

CALIFICACIÓN DE SEGURIDAD Y FACILIDAD DE USO (1 al 5): [   ] / 5

FIRMA / VALIDACIÓN DEL AGRICULTOR: _______________________________
```
