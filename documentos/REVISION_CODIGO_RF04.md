# 📋 Reporte de Revisión de Código — RF-04: Recomendación de Tratamiento y Catálogo Fitosanitario

**Proyecto:** OlivoScan — Detección Temprana de Plagas en el Olivo  
**Requerimiento Funcional Evaluado:** **RF-04 (Recomendación de tratamiento y catálogo fitosanitario)**  
**Fecha de Evaluación / Creación:** 2026-08-31  
**Propietario / Responsable:** Equipo de Desarrollo OlivoScan  
**Objetivo del RF-04:** Proporcionar sugerencias agronómicas personalizadas para el tratamiento de plagas y enfermedades detectadas (controles orgánicos, biológicos y químicos basados en normativas SENASA), integrando un catálogo fitosanitario interactivo con fichas técnicas, síntomas, condiciones de desarrollo y un módulo de alertas estacionales según el calendario agrícola.

---

## 📂 Archivos Intervinientes en RF-04

| # | Archivo | Tipo de Objeto | Capa Arquitectural | Responsabilidad en RF-04 |
|---|---|---|---|---|
| 1 | [components/analisis/AnalisisRecomendacionTratamiento.jsx](file:///c:/QWERTY/olivoscan/components/analisis/AnalisisRecomendacionTratamiento.jsx) | Componente React | Presentación / UI | Parseo estructurado del reporte Markdown de la IA y renderizado diferenciado de medidas orgánicas, químicas y precauciones. |
| 2 | [components/catalogo/CatalogoFichaPlaga.jsx](file:///c:/QWERTY/olivoscan/components/catalogo/CatalogoFichaPlaga.jsx) | Componente React | Presentación / UI | Ficha técnica interactiva por plaga con navegación por pestañas (General, Síntomas, Tratamientos) y visualizador de meses de riesgo. |
| 3 | [components/catalogo/CatalogoAlertaEstacional.jsx](file:///c:/QWERTY/olivoscan/components/catalogo/CatalogoAlertaEstacional.jsx) | Componente React | Presentación / Visual | Panel dinámico de alerta fitosanitaria que cruza la ubicación del agricultor con el mes en curso y los patrones biológicos de las plagas. |
| 4 | [app/catalogo/page.jsx](file:///c:/QWERTY/olivoscan/app/catalogo/page.jsx) | Página (Next.js App Router) | Presentación / Orquestación | Búsqueda y filtrado en vivo de plagas, gestión de CRUD para administradores y control de modales de edición/creación. |
| 5 | [app/api/catalogo/route.js](file:///c:/QWERTY/olivoscan/app/api/catalogo/route.js) | API Route Handler | Backend / API REST | Endpoints REST para consulta del catálogo público y operaciones de creación, edición y eliminación protegidas por rol en Supabase. |

---

## 🏷️ Estándar de Encabezado Comentado Obligatorio

Todos los archivos intervinientes deben implementar el siguiente encabezado comentado de 5 campos al inicio de su código fuente:

```javascript
// ============================================================
// NOMBRE OBJETO: [Ruta relativa / Nombre del archivo]
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-04 (Recomendación de tratamiento y catálogo fitosanitario)
// DESCRIPCION: [Descripción concisa y clara de la función del objeto]
// ============================================================
```

---

## 📊 Matriz Consolidada: 8 Pruebas de Clean Code vs 5 Archivos

Evaluación binaria estricta (**Cumple / No cumple**) de los 8 principios en cada archivo del requerimiento:

| # | Principio / Prueba de Calidad | AnalisisRecomendacionTratamiento.jsx | CatalogoFichaPlaga.jsx | CatalogoAlertaEstacional.jsx | page.jsx | route.js | Estado Global |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **1** | **No te repitas (DRY)** | ✅ Cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple |
| **2** | **Comenta lo necesario** | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple |
| **3** | **Fail Fast** | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple |
| **4** | **Evita los números mágicos** | ❌ No cumple | ❌ No cumple | ✅ Cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple |
| **5** | **Utiliza buenos nombres** | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ✅ Cumple | ❌ No cumple |
| **6** | **No uses variables globales** | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple |
| **7** | **Devuelve valores, no los imprimas** | ✅ Cumple | ✅ Cumple | ✅ Cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple |
| **8** | **Espacios en blanco para mejor lectura** | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple |

---

## 🔍 Checklist y Evaluación Detallada por Cada Archivo Interviniente

---

### 📁 1. components/analisis/AnalisisRecomendacionTratamiento.jsx

#### 📋 Checklist de las 8 Pruebas:
- [x] ✅ **No te repitas (DRY)** *(Cumple)*
- [x] ✅ **Fail Fast** *(Cumple)*
- [x] ✅ **No uses variables globales** *(Cumple)*
- [x] ✅ **Devuelve valores, no los imprimas** *(Cumple)*
- [x] ✅ **Espacios en blanco para mejor lectura** *(Cumple)*
- [ ] ❌ **Comenta lo necesario** *(No cumple)*
- [ ] ❌ **Evita los números mágicos** *(No cumple)*
- [ ] ❌ **Utiliza buenos nombres** *(No cumple)*

---

#### 🧪 Detalle de Pruebas y Código Antes / Después:

#### **P1. No te repitas (DRY)**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** La lógica de extracción mediante expresiones regulares para títulos y detalles se ejecuta a través de un único pipeline de procesamiento de texto estructurado.

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios básicos de una línea (// Parsea el texto Markdown, // Componente para renderizar las sugerencias). Requiere especificación formal con tipos mediante JSDoc.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios de una línea)
// Parsea el texto Markdown generado por la IA en bloques de tratamiento
function parsearRecomendacion(texto) { ... }

// ✅ DESPUÉS (JSDoc formal de especificación)
/**
 * Parsea el texto Markdown generado por la IA en bloques estructurados de tratamiento.
 *
 * @param {string} texto - Contenido en formato Markdown con las recomendaciones.
 * @returns {{ organico: Array<{titulo: string, detalle: string}>, quimico: Array<{titulo: string, detalle: string}>, advertencias: Array<{titulo: string, detalle: string}> } | null}
 */
function parsearRecomendacion(texto) { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Valida tempranamente si el texto es nulo, no es una cadena o no contiene al menos dos bloques delimitados por cabeceras de nivel 4 (####), retornando null inmediatamente.
* **Código de Validación:**
```javascript
// ✅ IMPLEMENTACIÓN FAIL FAST
function parsearRecomendacion(texto) {
  if (!texto || typeof texto !== 'string') {
    return null
  }
  const partes = texto.split('####')
  if (partes.length < MINIMO_BLOQUES_RECOMENDACION) {
    return null
  }
  // Procesamiento seguro...
}
```

#### **P4. Evita los números mágicos**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Presencia del número literal 2 en la validación partes.length < 2.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Número mágico incrustado)
if (partes.length < 2) return null

// ✅ DESPUÉS (Constante declarativa)
const MINIMO_BLOQUES_RECOMENDACION = 2

// Uso en código:
if (partes.length < MINIMO_BLOQUES_RECOMENDACION) return null
```

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Componente con prefijo de notación húngara ClsAnalisisRecomendacionTratamiento.
* **Código Antes / Después:**
```javascript
// ❌ ANTES
function ClsAnalisisRecomendacionTratamiento({ recomendacionRaw }) { ... }

// ✅ DESPUÉS
export default function AnalisisRecomendacionTratamiento({ recomendacionRaw }) { ... }
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Componente funcional puro que transforma propiedades de entrada en JSX sin variables mutables globales.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** No utiliza console.log ni console.error; devuelve null o el árbol JSX correspondiente.

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Formateo ordenado con separación clara entre las tarjetas de tratamiento orgánico, tratamiento químico y alertas de seguridad.

---

### 📁 2. components/catalogo/CatalogoFichaPlaga.jsx

#### 📋 Checklist de las 8 Pruebas:
- [x] ✅ **Fail Fast** *(Cumple)*
- [x] ✅ **No uses variables globales** *(Cumple)*
- [x] ✅ **Devuelve valores, no los imprimas** *(Cumple)*
- [x] ✅ **Espacios en blanco para mejor lectura** *(Cumple)*
- [ ] ❌ **No te repitas (DRY)** *(No cumple)*
- [ ] ❌ **Comenta lo necesario** *(No cumple)*
- [ ] ❌ **Evita los números mágicos** *(No cumple)*
- [ ] ❌ **Utiliza buenos nombres** *(No cumple)*

---

#### 🧪 Detalle de Pruebas y Código Antes / Después:

#### **P1. No te repitas (DRY)**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** El arreglo de doce meses del año estaba declarado de forma idéntica en este componente y en CatalogoAlertaEstacional.jsx y app/catalogo/page.jsx.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Lista declarada localmente de forma duplicada)
const MESES_ANIO = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

// ✅ DESPUÉS (Centralizado y exportado para uso común)
export const MESES_DEL_ANIO = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]
```

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios de secciones obvias (// Control de Pestañas, // Contenido Dinamico). Requiere JSDoc con descripción de props.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios JSX triviales)
// Control de Pestañas
// Calendario de Riesgo Estacional
function ClsCatalogoFichaPlaga({ plaga, esAdmin = false, onEditar, onEliminar }) { ... }

// ✅ DESPUÉS (JSDoc formal)
/**
 * Ficha técnica interactiva para explorar una plaga o afección fitosanitaria del olivar.
 *
 * @param {Object} props
 * @param {Object} props.plaga - Datos técnicos de la plaga.
 * @param {boolean} [props.esAdmin=false] - Habilita controles administrativos de edición y borrado.
 * @param {(plaga: Object) => void} [props.onEditar] - Manejador para editar la ficha.
 * @param {(plaga: Object) => void} [props.onEliminar] - Manejador para eliminar la ficha.
 */
export default function CatalogoFichaPlaga({ plaga, esAdmin = false, onEditar, onEliminar }) { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Desestructura propiedades con valores por defecto seguros (meses_riesgo = []) para prevenir errores si el registro llega incompleto.

#### **P4. Evita los números mágicos**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Uso de números literales 0 y 3 para truncar el nombre del mes (mes.substring(0, 3)).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Número mágico incrustado)
const abreviatura = mes.substring(0, 3)

// ✅ DESPUÉS (Constante declarada)
const LONGITUD_ABREVIATURA_MES = 3

// Uso en código:
const abreviatura = mes.substring(0, LONGITUD_ABREVIATURA_MES)
```

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Nombre del componente con notación húngara ClsCatalogoFichaPlaga.
* **Código Antes / Después:**
```javascript
// ❌ ANTES
function ClsCatalogoFichaPlaga({ plaga, esAdmin = false, onEditar, onEliminar }) { ... }

// ✅ DESPUÉS
export default function CatalogoFichaPlaga({ plaga, esAdmin = false, onEditar, onEliminar }) { ... }
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Estado de la pestaña activa gestionado localmente con useState.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Componente puramente visual sin salidas directas a consola.

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Bloques visuales limpios para pestañas de General, Síntomas y Tratamientos.

---

### 📁 3. components/catalogo/CatalogoAlertaEstacional.jsx

#### 📋 Checklist de las 8 Pruebas:
- [x] ✅ **Fail Fast** *(Cumple)*
- [x] ✅ **Evita los números mágicos** *(Cumple)*
- [x] ✅ **No uses variables globales** *(Cumple)*
- [x] ✅ **Devuelve valores, no los imprimas** *(Cumple)*
- [x] ✅ **Espacios en blanco para mejor lectura** *(Cumple)*
- [ ] ❌ **No te repitas (DRY)** *(No cumple)*
- [ ] ❌ **Comenta lo necesario** *(No cumple)*
- [ ] ❌ **Utiliza buenos nombres** *(No cumple)*

---

#### 🧪 Detalle de Pruebas y Código Antes / Después:

#### **P1. No te repitas (DRY)**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Redeclaración del arreglo de meses en lugar de importarlo de la fuente única de verdad.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Arreglo de meses repetido)
const MESES_ANIO = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', ...]

// ✅ DESPUÉS (Importación reutilizable)
import { MESES_DEL_ANIO } from './CatalogoFichaPlaga'
```

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios que solo traducen nombres de variables (// Obtener el mes actual, // Filtrar plagas en riesgo). Requiere JSDoc formal.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios de una línea)
// Tarjeta para mostrar alertas estacionales segun el mes actual
function ClsCatalogoAlertaEstacional({ plagas = [], zonaUsuario = '' }) { ... }

// ✅ DESPUÉS (JSDoc formal)
/**
 * Tarjeta inteligente que evalúa la zona geográfica y el mes actual
 * para alertar sobre riesgos inminentes de plagas.
 *
 * @param {Object} props
 * @param {Array<Object>} [props.plagas=[]] - Catálogo de plagas registradas.
 * @param {string} [props.zonaUsuario=''] - Ubicación geográfica del agricultor.
 */
export default function CatalogoAlertaEstacional({ plagas = [], zonaUsuario = '' }) { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Verificación segura mediante plaga.meses_riesgo && plaga.meses_riesgo.includes(mesActual) para prevenir errores con registros sin calendario.

#### **P4. Evita los números mágicos**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** El cálculo del mes se realiza de forma limpia mediante new Date().getMonth() sobre el arreglo ordenado de meses.

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Uso de prefijos húngaros ClsCatalogoAlertaEstacional y variables abreviadas de una sola letra (p) en filtros y mapas.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Variables de una sola letra y prefijo)
function ClsCatalogoAlertaEstacional({ plagas = [], zonaUsuario = '' }) {
  const plagasRiesgo = plagas.filter(p => p.meses_riesgo && p.meses_riesgo.includes(mesActual))
  return <div>{plagasRiesgo.map(p => <div key={p.id}>{p.nombre}</div>)}</div>
}

// ✅ DESPUÉS (Nombres descriptivos y limpios)
export default function CatalogoAlertaEstacional({ plagas = [], zonaUsuario = '' }) {
  const plagasConRiesgoActivo = plagas.filter(
    (plaga) => plaga.meses_riesgo && plaga.meses_riesgo.includes(mesActual)
  )
  return <div>{plagasConRiesgoActivo.map((plaga) => <div key={plaga.id}>{plaga.nombre}</div>)}</div>
}
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Función presentacional sin variables globales mutables.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Retorna JSX condicional limpio según si existen plagas con riesgo activo o follaje seguro.

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Jerarquía visual clara con distinción de colores entre estado de alerta (ámbar) y estado seguro (verde).

---

### 📁 4. app/catalogo/page.jsx

#### 📋 Checklist de las 8 Pruebas:
- [x] ✅ **Fail Fast** *(Cumple)*
- [x] ✅ **No uses variables globales** *(Cumple)*
- [x] ✅ **Espacios en blanco para mejor lectura** *(Cumple)*
- [ ] ❌ **No te repitas (DRY)** *(No cumple)*
- [ ] ❌ **Comenta lo necesario** *(No cumple)*
- [ ] ❌ **Evita los números mágicos** *(No cumple)*
- [ ] ❌ **Utiliza buenos nombres** *(No cumple)*
- [ ] ❌ **Devuelve valores, no los imprimas** *(No cumple)*

---

#### 🧪 Detalle de Pruebas y Código Antes / Después:

#### **P1. No te repitas (DRY)**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** La lógica para hacer scroll hacia el inicio del formulario tras un error o éxito se repetía cuatro veces en diferentes ramas de ejecución. Asimismo, se duplicaba la lista MESES_TODOS.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Scroll repetido manualmente en múltiples funciones)
const el = document.getElementById('form-plaga')
if (el) el.scrollTo({ top: 0, behavior: 'smooth' })

// ✅ DESPUÉS (Función helper reutilizable e importación de meses)
import { MESES_DEL_ANIO } from '@/components/catalogo/CatalogoFichaPlaga'

function desplazarAlInicioFormulario(idElemento = 'form-edicion-plaga') {
  const elemento = document.getElementById(idElemento)
  if (elemento) {
    elemento.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
```

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios obvios sobre llamadas a hooks y renderizado (// Estados locales para filtros, // Modal para crear o editar plaga).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios redundantes)
// Estados locales para filtros
const [busqueda, setBusqueda] = useState('')
// Manejar la apertura del modal para crear una nueva plaga
function alAbrirModalCrear() { ... }

// ✅ DESPUÉS (Código autoexplicativo)
const [terminoBusqueda, setTerminoBusqueda] = useState('')

function manejarAbrirModalCrear() { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Valida campos requeridos (nombre, descripcion, sintomas, condiciones) antes de iniciar peticiones asíncronas a la base de datos.

#### **P4. Evita los números mágicos**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Uso de setTimeout con el literal 1200 milisegundos para autocerrar notificaciones.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Número mágico en temporizador)
setTimeout(() => { setMensajeExito(null) }, 1200)

// ✅ DESPUÉS (Constante declarada)
const TIEMPO_ESPERA_NOTIFICACION_MS = 1200

// Uso en código:
setTimeout(() => { setMensajeExito(null) }, TIEMPO_ESPERA_NOTIFICACION_MS)
```

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Uso de prefijos húngaros ClsCatalogoPage y variables abreviadas prev en actualizadores de estado funcional.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Abreviaciones y prefijos)
function ClsCatalogoPage() {
  setPlagas((prev) => prev.filter(p => p.id !== idPlaga))
}

// ✅ DESPUÉS (Nombres idiomáticos completos)
export default function CatalogoPage() {
  setPlagas((listaAnterior) => listaAnterior.filter((plaga) => plaga.id !== idPlaga))
}
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Estado del catálogo, filtros y modales encapsulados dentro del scope del componente.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Presencia de console.error directos al fallar la carga, edición o borrado de plagas.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (console.error en UI)
catch (error) {
  console.error('Error al eliminar plaga:', error)
  setMensajeError('No se pudo eliminar el registro.')
}

// ✅ DESPUÉS (Manejo limpio sin ensuciar la consola en producción)
catch (error) {
  const mensajeAmigable = error instanceof Error ? error.message : 'No se pudo completar la eliminación del registro.'
  setMensajeError(mensajeAmigable)
}
```

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Excelente distribución entre encabezado de catálogo, buscador, alerta estacional, grid de fichas y modal administrativo.

---

### 📁 5. app/api/catalogo/route.js

#### 📋 Checklist de las 8 Pruebas:
- [x] ✅ **Fail Fast** *(Cumple)*
- [x] ✅ **Utiliza buenos nombres** *(Cumple)*
- [x] ✅ **No uses variables globales** *(Cumple)*
- [x] ✅ **Espacios en blanco para mejor lectura** *(Cumple)*
- [ ] ❌ **No te repitas (DRY)** *(No cumple)*
- [ ] ❌ **Comenta lo necesario** *(No cumple)*
- [ ] ❌ **Evita los números mágicos** *(No cumple)*
- [ ] ❌ **Devuelve valores, no los imprimas** *(No cumple)*

---

#### 🧪 Detalle de Pruebas y Código Antes / Después:

#### **P1. No te repitas (DRY)**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Construcción repetida de objetos Response.json para errores y respuestas exitosas en los métodos GET, POST, PUT y DELETE.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Respuestas JSON duplicadas en cada handler)
return Response.json({ datos: null, error: 'No autorizado' }, { status: 401 })
return Response.json({ datos: null, error: 'Faltan campos obligatorios' }, { status: 400 })

// ✅ DESPUÉS (Helpers de respuesta centralizados)
function respuestaError(mensaje, status = 400) {
  return Response.json({ datos: null, error: mensaje }, { status })
}
function respuestaExitosa(datos, status = 200) {
  return Response.json({ datos, error: null }, { status })
}
```

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios redundantes en cada método (// Metodo GET para listar, // Metodo POST para crear). Requiere JSDoc formal con el contrato de la API.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios de una sola línea)
// Metodo GET para consultar el catalogo completo de plagas
export async function GET() { ... }

// ✅ DESPUÉS (JSDoc formal de endpoint)
/**
 * Consulta y devuelve el catálogo completo de plagas fitosanitarias ordenadas por nombre.
 * @returns {Promise<Response>} Respuesta JSON con la lista de plagas.
 */
export async function GET() { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Valida tempranamente la presencia de tokens Bearer y roles administrativos antes de ejecutar inserciones, actualizaciones o borrados en Supabase.

#### **P4. Evita los números mágicos**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Códigos de estado HTTP (200, 201, 400, 401, 403, 500) dispersos como literales.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Códigos de estado numéricos incrustados)
{ status: 401 }
{ status: 403 }
{ status: 500 }

// ✅ DESPUÉS (Constantes declaradas al inicio del archivo)
const CODIGOS_HTTP = {
  OK: 200,
  CREADO: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  INTERNAL_ERROR: 500,
}
```

#### **P5. Utiliza buenos nombres**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Nombres autoexplicativos en variables de negocio (datosPlaga, idPlaga, errorBaseDatos).

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Route Handlers asíncronos y desacoplados sin estado global mutable.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Múltiples llamadas directas a console.error ante fallos de base de datos.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Impresión directa en consola del backend)
catch (error) {
  console.error('Error critico en API route de catalogo:', error)
  return Response.json({ datos: null, error: error.message }, { status: 500 })
}

// ✅ DESPUÉS (Retorno estructurado de error JSON)
catch (error) {
  const mensaje = error instanceof Error ? error.message : 'Error inesperado al procesar la solicitud del catálogo.'
  return respuestaError(mensaje, CODIGOS_HTTP.INTERNAL_ERROR)
}
```

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Clara separación visual entre los métodos GET, POST, PUT y DELETE.

---

## 📋 Checklist General Consolidado de Calidad de Código — RF-04

| ID | Prueba / Principio de Clean Code | Enfoque Evaluado en los Archivos de RF-04 | Estado General | Resultado de Evaluación |
|:---:|---|---|:---:|---|
| **CK-01** | **1. No te repitas (DRY)** | Centralización del arreglo MESES_DEL_ANIO en una constante única y helpers para respuestas HTTP en API y scroll en página. | ❌ No cumple | Centralizar lista de meses y helpers compartidos. |
| **CK-02** | **2. Comenta lo necesario** | Encabezado obligatorio de 5 campos en cada archivo, especificación JSDoc formal y eliminación de comentarios redundantes. | ❌ No cumple | Depurar comentarios obvios e implementar encabezados y JSDoc. |
| **CK-03** | **3. Fail Fast** | Cláusulas de guarda para validación de estructura Markdown, campos obligatorios en CRUD y control de autorización en API. | ✅ Cumple | Validaciones tempranas activas en todos los archivos. |
| **CK-04** | **4. Evita los números mágicos** | Extracción de literales (3, 1200, 2, códigos HTTP) a constantes declarativas (LONGITUD_ABREVIATURA_MES, CODIGOS_HTTP). | ❌ No cumple | Declarar constantes descriptivas de límites y tiempos. |
| **CK-05** | **5. Utiliza buenos nombres** | Eliminación de notación húngara (ClsAnalisisRecomendacionTratamiento, ClsCatalogoFichaPlaga) y variables de una letra. | ❌ No cumple | Renombrar componentes y variables a nomenclatura idiomática. |
| **CK-06** | **6. No uses variables globales** | Encapsulamiento de estados de catálogo, filtros y modales dentro del ámbito de los componentes y constantes inmutables. | ✅ Cumple | Cumplimiento total en la gestión de estado de React. |
| **CK-07** | **7. Devuelve valores, no los imprimas** | Supresión de llamadas descontroladas a console.error en componentes cliente y API; retorno de errores estructurados. | ❌ No cumple | Reemplazar logs directos por manejo controlado de errores. |
| **CK-08** | **8. Espacios en blanco para mejor lectura** | Indentación consistente de 2 espacios, separación lógica entre tarjetas de tratamientos, fichas y alertas estacionales. | ✅ Cumple | Formato y legibilidad visual óptimos en todo el módulo. |

---

## 🛠️ Código Completo Refactorizado (Para tu Aprobación)

A continuación se presentan los códigos completos propuestos para los componentes principales de **RF-04**:

### 1. `components/analisis/AnalisisRecomendacionTratamiento.jsx`

```jsx
// ============================================================
// NOMBRE OBJETO: components/analisis/AnalisisRecomendacionTratamiento.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-04 (Recomendación de tratamiento y catálogo fitosanitario)
// DESCRIPCION: Componente para parsear y renderizar recomendaciones
//              agronómicas generadas por IA divididas en control
//              orgánico/preventivo, químico y precauciones de seguridad.
// ============================================================

import React from 'react'
import { Leaf, ShieldAlert, FlaskConical } from 'lucide-react'

const MINIMO_BLOQUES_RECOMENDACION = 2

/**
 * Parsea el texto Markdown generado por la IA en bloques estructurados de tratamiento.
 *
 * @param {string} texto - Contenido en formato Markdown con las recomendaciones.
 * @returns {{ organico: Array<{titulo: string, detalle: string}>, quimico: Array<{titulo: string, detalle: string}>, advertencias: Array<{titulo: string, detalle: string}> } | null}
 */
function parsearRecomendacion(texto) {
  if (!texto || typeof texto !== 'string') {
    return null
  }

  const partes = texto.split('####')
  if (partes.length < MINIMO_BLOQUES_RECOMENDACION) {
    return null
  }

  let organico = []
  let quimico = []
  let advertencias = []

  partes.forEach((parte) => {
    const lineas = parte.trim().split('\n')
    const cabecera = lineas[0].replace(/[^\w\sáéíóúÁÉÍÓÚñÑ]/g, '').trim().toLowerCase()

    const items = lineas
      .slice(1)
      .map((linea) => linea.trim())
      .filter((linea) => linea.startsWith('-') || linea.startsWith('*'))
      .map((linea) => {
        const coincidencia = linea.match(/^[*-]\s+\*\*(.*?)\*\*[:\s]+(.*)/)
        if (coincidencia) {
          return {
            titulo: coincidencia[1].trim(),
            detalle: coincidencia[2].trim()
          }
        }
        return {
          titulo: '',
          detalle: linea.replace(/^[*-]\s+/, '').trim()
        }
      })

    if (items.length > 0) {
      if (
        cabecera.includes('organico') ||
        cabecera.includes('orgánico') ||
        cabecera.includes('preventivo') ||
        cabecera.includes('mantenimiento')
      ) {
        organico = items
      } else if (
        cabecera.includes('quimico') ||
        cabecera.includes('químico') ||
        cabecera.includes('manejo')
      ) {
        quimico = items
      } else if (
        cabecera.includes('advertencia') ||
        cabecera.includes('precaucion') ||
        cabecera.includes('precaución') ||
        cabecera.includes('seguridad')
      ) {
        advertencias = items
      }
    }
  })

  return { organico, quimico, advertencias }
}

/**
 * Componente para renderizar las sugerencias agronómicas y tratamientos
 * emitidos por la Inteligencia Artificial.
 *
 * @param {Object} props
 * @param {string} props.recomendacionRaw - Cadena con el reporte de recomendaciones.
 * @returns {JSX.Element|null}
 */
export default function AnalisisRecomendacionTratamiento({ recomendacionRaw }) {
  if (!recomendacionRaw) return null

  const datosParseados = parsearRecomendacion(recomendacionRaw)

  if (!datosParseados || (datosParseados.organico.length === 0 && datosParseados.quimico.length === 0)) {
    return (
      <div className="w-full bg-white p-6 rounded-2xl border border-olive-100 shadow-glass">
        <h3 className="text-lg font-bold text-olive-950 mb-4 flex items-center gap-2">
          <Leaf className="w-5 h-5 text-olive-600" />
          Recomendaciones de Tratamiento
        </h3>
        <div className="prose prose-olive max-w-none text-sm text-olive-800 space-y-4 whitespace-pre-line">
          {recomendacionRaw.replace(/###/g, '').replace(/####/g, '').replace(/\*\*/g, '')}
        </div>
      </div>
    )
  }

  const { organico, quimico, advertencias } = datosParseados

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1">
        <h3 className="text-xl font-bold text-olive-950">
          Plan de Tratamiento Sugerido por IA
        </h3>
        <p className="text-xs text-olive-500">
          Sugerencias agronómicas generadas en base a la plaga y nivel de severidad detectado.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col bg-green-50/30 p-6 rounded-2xl border border-green-100/60 shadow-sm">
          <div className="flex items-center gap-2.5 mb-4 text-green-800 font-bold text-base">
            <span className="p-1.5 bg-green-100 text-green-700 rounded-lg">
              <Leaf className="w-5 h-5" />
            </span>
            Tratamiento Orgánico y Preventivo
          </div>
          {organico.length > 0 ? (
            <ul className="space-y-3.5 flex-1">
              {organico.map((item, indice) => (
                <li key={indice} className="flex gap-2 text-sm text-olive-850">
                  <span className="text-green-600 mt-1 select-none font-bold">&#8226;</span>
                  <div>
                    {item.titulo && <strong className="text-green-950 block md:inline mr-1">{item.titulo}:</strong>}
                    <span className="text-olive-750">{item.detalle}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-olive-500 italic flex-1 flex items-center">
              No se especifican medidas biológicas específicas para este estado.
            </p>
          )}
        </div>

        <div className="flex flex-col bg-blue-50/20 p-6 rounded-2xl border border-blue-100/40 shadow-sm">
          <div className="flex items-center gap-2.5 mb-4 text-blue-800 font-bold text-base">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <FlaskConical className="w-5 h-5" />
            </span>
            Tratamiento Químico (Control Sintético)
          </div>
          {quimico.length > 0 ? (
            <ul className="space-y-3.5 flex-1">
              {quimico.map((item, indice) => (
                <li key={indice} className="flex gap-2 text-sm text-olive-850">
                  <span className="text-blue-600 mt-1 select-none font-bold">&#8226;</span>
                  <div>
                    {item.titulo && <strong className="text-blue-950 block md:inline mr-1">{item.titulo}:</strong>}
                    <span className="text-olive-750">{item.detalle}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-olive-500 italic flex-1 flex items-center">
              No se justifica el uso de químicos sintéticos en este nivel de severidad.
            </p>
          )}
        </div>
      </div>

      {advertencias.length > 0 && (
        <div className="bg-red-50/40 border border-red-100 p-5 rounded-2xl flex gap-3">
          <ShieldAlert className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h4 className="font-bold text-red-950 text-sm">
              Advertencias y Precauciones de Seguridad
            </h4>
            <ul className="space-y-1.5">
              {advertencias.map((item, indice) => (
                <li key={indice} className="text-xs text-red-900 leading-relaxed">
                  {item.titulo && <strong>{item.titulo}: </strong>}
                  {item.detalle}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
```

---

### 2. `components/catalogo/CatalogoFichaPlaga.jsx`

```jsx
// ============================================================
// NOMBRE OBJETO: components/catalogo/CatalogoFichaPlaga.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-04 (Recomendación de tratamiento y catálogo fitosanitario)
// DESCRIPCION: Ficha técnica interactiva con pestañas de información,
//              síntomas, condiciones y tratamientos con calendario de riesgo.
// ============================================================

import React, { useState } from 'react'
import { Info, AlertTriangle, Activity, FlaskConical, Leaf, Pencil, Trash2 } from 'lucide-react'

const LONGITUD_ABREVIATURA_MES = 3

export const MESES_DEL_ANIO = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

/**
 * Ficha técnica interactiva para explorar una plaga o afección fitosanitaria del olivar.
 *
 * @param {Object} props
 * @param {Object} props.plaga - Datos técnicos de la plaga.
 * @param {boolean} [props.esAdmin=false] - Habilita controles administrativos de edición y borrado.
 * @param {(plaga: Object) => void} [props.onEditar] - Manejador para editar la ficha.
 * @param {(plaga: Object) => void} [props.onEliminar] - Manejador para eliminar la ficha.
 */
export default function CatalogoFichaPlaga({ plaga, esAdmin = false, onEditar, onEliminar }) {
  const [pestañaActiva, setPestañaActiva] = useState('info')

  const {
    nombre,
    descripcion,
    sintomas,
    condiciones,
    tratamiento_quimico: tratamientoQuimico,
    tratamiento_organico: tratamientoOrganico,
    imagen_referencia_url: imagenReferenciaUrl,
    meses_riesgo: mesesRiesgo = []
  } = plaga

  return (
    <div className="flex flex-col bg-white rounded-2xl border border-olive-100 overflow-hidden shadow-glass hover:shadow-md transition-all duration-300">
      <div className="relative h-48 bg-olive-50 overflow-hidden">
        {esAdmin && (
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            <button
              type="button"
              onClick={() => onEditar && onEditar(plaga)}
              className="p-2 bg-white/95 hover:bg-white text-olive-800 hover:text-olive-650 rounded-lg shadow-sm border border-olive-150 backdrop-blur-sm cursor-pointer transition-all hover:scale-105 active:scale-95 flex items-center justify-center"
              title="Editar ficha técnica"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onEliminar && onEliminar(plaga)}
              className="p-2 bg-red-500/90 hover:bg-red-650 text-white rounded-lg shadow-sm cursor-pointer transition-all hover:scale-105 active:scale-95 flex items-center justify-center border border-red-600"
              title="Eliminar ficha técnica"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {imagenReferenciaUrl ? (
          <img
            src={imagenReferenciaUrl}
            alt={nombre}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full text-olive-350">
            <Info className="w-12 h-12" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex flex-col justify-end p-5">
          <h4 className="text-lg font-bold text-white leading-tight">
            {nombre}
          </h4>
        </div>
      </div>

      <div className="flex border-b border-olive-100 bg-olive-50/50">
        <button
          type="button"
          onClick={() => setPestañaActiva('info')}
          className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-all cursor-pointer ${
            pestañaActiva === 'info'
              ? 'border-olive-500 text-olive-950 bg-white font-bold'
              : 'border-transparent text-olive-600 hover:text-olive-850 hover:bg-olive-50/20'
          }`}
        >
          General
        </button>
        <button
          type="button"
          onClick={() => setPestañaActiva('sintomas')}
          className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-all cursor-pointer ${
            pestañaActiva === 'sintomas'
              ? 'border-olive-500 text-olive-950 bg-white font-bold'
              : 'border-transparent text-olive-600 hover:text-olive-850 hover:bg-olive-50/20'
          }`}
        >
          Síntomas y Entorno
        </button>
        <button
          type="button"
          onClick={() => setPestañaActiva('tratamientos')}
          className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-all cursor-pointer ${
            pestañaActiva === 'tratamientos'
              ? 'border-olive-500 text-olive-950 bg-white font-bold'
              : 'border-transparent text-olive-600 hover:text-olive-850 hover:bg-olive-50/20'
          }`}
        >
          Tratamiento
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-4 min-h-[180px]">
        {pestañaActiva === 'info' && (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <p className="text-xs text-olive-750 leading-relaxed">
              {descripcion}
            </p>

            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-olive-400 block">
                Meses de mayor riesgo de infección
              </span>
              <div className="grid grid-cols-6 gap-1">
                {MESES_DEL_ANIO.map((mes) => {
                  const tieneRiesgo = mesesRiesgo.includes(mes)
                  const abreviatura = mes.substring(0, LONGITUD_ABREVIATURA_MES)
                  return (
                    <div
                      key={mes}
                      title={`${mes}: ${tieneRiesgo ? 'Riesgo Alto' : 'Riesgo Bajo'}`}
                      className={`text-[9px] font-bold text-center py-1.5 rounded transition-colors ${
                        tieneRiesgo
                          ? 'bg-red-50 text-red-700 border border-red-100'
                          : 'bg-olive-50/50 text-olive-400 border border-olive-100/30'
                      }`}
                    >
                      {abreviatura}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {pestañaActiva === 'sintomas' && (
          <div className="space-y-4 flex-1">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-olive-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-olive-600" />
                Síntomas característicos
              </span>
              <p className="text-xs text-olive-850 leading-relaxed bg-olive-50/40 p-3 rounded-lg border border-olive-100/50">
                {sintomas}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-olive-400 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-olive-600" />
                Condiciones de desarrollo
              </span>
              <p className="text-xs text-olive-850 leading-relaxed bg-olive-50/40 p-3 rounded-lg border border-olive-100/50">
                {condiciones}
              </p>
            </div>
          </div>
        )}

        {pestañaActiva === 'tratamientos' && (
          <div className="space-y-4 flex-1">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-green-700 flex items-center gap-1 font-semibold">
                <Leaf className="w-3.5 h-3.5" />
                Medidas Orgánicas / Preventivas
              </span>
              <p className="text-xs text-olive-850 leading-relaxed bg-green-50/10 p-3 rounded-lg border border-green-100/30">
                {tratamientoOrganico}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1 font-semibold">
                <FlaskConical className="w-3.5 h-3.5" />
                Medidas Químicas
              </span>
              <p className="text-xs text-olive-850 leading-relaxed bg-blue-50/10 p-3 rounded-lg border border-blue-100/35">
                {tratamientoQuimico}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
```

---

### 3. `components/catalogo/CatalogoAlertaEstacional.jsx`

```jsx
// ============================================================
// NOMBRE OBJETO: components/catalogo/CatalogoAlertaEstacional.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-04 (Recomendación de tratamiento y catálogo fitosanitario)
// DESCRIPCION: Panel dinámico de alerta fitosanitaria que evalúa la
//              ubicación del agricultor y el mes actual para avisar
//              sobre condiciones biológicamente favorables para plagas.
// ============================================================

import React from 'react'
import { Calendar, AlertTriangle, ShieldCheck, MapPin } from 'lucide-react'
import { MESES_DEL_ANIO } from './CatalogoFichaPlaga'

/**
 * Tarjeta inteligente que evalúa la zona geográfica y el mes actual
 * para alertar sobre riesgos inminentes de plagas.
 *
 * @param {Object} props
 * @param {Array<Object>} [props.plagas=[]] - Catálogo de plagas registradas.
 * @param {string} [props.zonaUsuario=''] - Ubicación geográfica del agricultor.
 */
export default function CatalogoAlertaEstacional({ plagas = [], zonaUsuario = '' }) {
  const indiceMesActual = new Date().getMonth()
  const mesActual = MESES_DEL_ANIO[indiceMesActual]

  const plagasConRiesgoActivo = plagas.filter(
    (plaga) => plaga.meses_riesgo && plaga.meses_riesgo.includes(mesActual)
  )

  const tieneRiesgoActivo = plagasConRiesgoActivo.length > 0

  return (
    <div className={`w-full p-6 rounded-2xl border transition-all duration-300 ${
      tieneRiesgoActivo
        ? 'bg-amber-50/40 border-amber-200 shadow-sm'
        : 'bg-green-50/20 border-green-200/50 shadow-sm'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className={`p-1.5 rounded-lg ${
              tieneRiesgoActivo ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
            }`}>
              <Calendar className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-bold text-olive-950">
              Riesgo Estacional - {mesActual}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-olive-650 font-medium">
            <MapPin className="w-4 h-4 text-olive-500" />
            <span>Zona del Agricultor: </span>
            <strong className="text-olive-850">
              {zonaUsuario || 'No especificada en perfil'}
            </strong>
          </div>
        </div>

        <div>
          {tieneRiesgoActivo ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 text-white font-semibold text-xs rounded-xl shadow-sm">
              <AlertTriangle className="w-4 h-4" />
              Riesgo Activo
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 text-white font-semibold text-xs rounded-xl shadow-sm">
              <ShieldCheck className="w-4 h-4" />
              Follaje Seguro
            </div>
          )}
        </div>
      </div>

      <hr className={`my-4 ${tieneRiesgoActivo ? 'border-amber-200/60' : 'border-green-200/40'}`} />

      {tieneRiesgoActivo ? (
        <div className="space-y-3">
          <p className="text-xs text-olive-750 leading-relaxed">
            Las condiciones climáticas de <strong className="text-olive-900">{mesActual}</strong> favorecen biológicamente el desarrollo de las siguientes amenazas en tu región:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {plagasConRiesgoActivo.map((plaga) => (
              <div
                key={plaga.id}
                className="flex items-start gap-2.5 p-3.5 bg-white rounded-xl border border-amber-200/60 shadow-sm"
              >
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-olive-900 mb-0.5">
                    {plaga.nombre}
                  </h4>
                  <p className="text-[11px] text-olive-600 line-clamp-2 leading-relaxed">
                    {plaga.sintomas}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          <p className="text-xs text-olive-750 leading-relaxed">
            Durante el mes de <strong className="text-olive-900">{mesActual}</strong>, no se registran amenazas estacionales críticas activas por defecto para tu cultivo.
          </p>
          <p className="text-[11px] text-olive-500">
            Sigue realizando inspecciones preventivas habituales de salud foliar en tu parcela.
          </p>
        </div>
      )}
    </div>
  )
}
```
