# 📋 Reporte de Revisión de Código — RF-05: Historial de Análisis con Filtros y Comparación

**Proyecto:** OlivoScan — Detección Temprana de Plagas en el Olivo  
**Requerimiento Funcional Evaluado:** **RF-05 (Historial de análisis con filtros y comparación)**  
**Fecha de Evaluación / Creación:** 2026-08-31  
**Propietario / Responsable:** Equipo de Desarrollo OlivoScan  
**Objetivo del RF-05:** Proveer al agricultor un historial interactivo con todos los diagnósticos realizados sobre sus parcelas de olivar, permitiendo filtrar por término de búsqueda, nivel de severidad, tipo de plaga y rango de fechas, comparar cronológicamente dos estados foliares para medir la evolución de la plaga, compartir diagnósticos mediante enlaces seguros y exportar reportes técnicos en formato PDF.

---

## 📂 Archivos Intervinientes en RF-05

| # | Archivo | Tipo de Objeto | Capa Arquitectural | Responsabilidad en RF-05 |
|---|---|---|---|---|
| 1 | [app/historial/page.jsx](file:///c:/QWERTY/olivoscan/app/historial/page.jsx) | Página (Next.js App Router) | Presentación / Orquestación | Orquestación general del módulo de historial, gestión de filtros combinados, control de selección dual para comparación y modales de confirmación. |
| 2 | [components/historial/HistorialFiltros.jsx](file:///c:/QWERTY/olivoscan/components/historial/HistorialFiltros.jsx) | Componente React | Presentación / UI | Barra de herramientas y filtros reactivos (buscador textual, selector de severidad, selector de plaga, rango de fechas y botón de restablecimiento). |
| 3 | [components/historial/HistorialLista.jsx](file:///c:/QWERTY/olivoscan/components/historial/HistorialLista.jsx) | Componente React | Presentación / UI | Cuadrícula de tarjetas de análisis con expansión de detalles, checkboxes de comparación, generación de reportes PDF y copiado de enlace compartido. |
| 4 | [components/historial/HistorialComparacion.jsx](file:///c:/QWERTY/olivoscan/components/historial/HistorialComparacion.jsx) | Componente React | Presentación / Visual | Panel comparativo que organiza cronológicamente dos diagnósticos seleccionados para evaluar visual y clínicamente la evolución fitosanitaria. |
| 5 | [hooks/useHistorial.js](file:///c:/QWERTY/olivoscan/hooks/useHistorial.js) | Custom Hook React | Lógica de Negocio / Cliente | Encapsulamiento de consultas y eliminaciones sobre la tabla public.analisis en Supabase respetando las políticas RLS del usuario autenticado. |

---

## 🏷️ Estándar de Encabezado Comentado Obligatorio

Todos los archivos intervinientes deben implementar el siguiente encabezado comentado de 5 campos al inicio de su código fuente:

```javascript
// ============================================================
// NOMBRE OBJETO: [Ruta relativa / Nombre del archivo]
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-05 (Historial de análisis con filtros y comparación)
// DESCRIPCION: [Descripción concisa y clara de la función del objeto]
// ============================================================
```

---

## 📊 Matriz Consolidada: 8 Pruebas de Clean Code vs 5 Archivos

Evaluación binaria estricta (**Cumple / No cumple**) de los 8 principios en cada archivo del requerimiento:

| # | Principio / Prueba de Calidad | page.jsx | HistorialFiltros.jsx | HistorialLista.jsx | HistorialComparacion.jsx | useHistorial.js | Estado Global |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **1** | **No te repitas (DRY)** | ❌ No cumple | ✅ Cumple | ❌ No cumple | ❌ No cumple | ✅ Cumple | ❌ No cumple |
| **2** | **Comenta lo necesario** | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple |
| **3** | **Fail Fast** | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ❌ No cumple | ❌ No cumple |
| **4** | **Evita los números mágicos** | ❌ No cumple | ✅ Cumple | ❌ No cumple | ✅ Cumple | ✅ Cumple | ❌ No cumple |
| **5** | **Utiliza buenos nombres** | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ✅ Cumple | ❌ No cumple |
| **6** | **No uses variables globales** | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple |
| **7** | **Devuelve valores, no los imprimas** | ❌ No cumple | ✅ Cumple | ❌ No cumple | ✅ Cumple | ❌ No cumple | ❌ No cumple |
| **8** | **Espacios en blanco para mejor lectura** | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple |

---

## 🔍 Checklist y Evaluación Detallada por Cada Archivo Interviniente

---

### 📁 1. app/historial/page.jsx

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
* **Hallazgo:** La evaluación del límite de selección para comparación se repetía en múltiples funciones y se duplicaba con el valor interno de la lista.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Validación repetida)
if (objIdsSeleccionados.length >= 2) return

// ✅ DESPUÉS (Constante compartida reutilizable)
import { LIMITE_MAXIMO_COMPARACION } from '@/components/historial/HistorialComparacion'

if (idsSeleccionados.length >= LIMITE_MAXIMO_COMPARACION) return
```

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios redundantes en declaraciones de estado (// Estados de filtros, // Modal de confirmacion de eliminacion).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios de una línea obvios)
// Estados locales para filtros reactivos
const [strBusqueda, setStrBusqueda] = useState('')
// Modal de eliminacion
const [idParaEliminar, setIdParaEliminar] = useState(null)

// ✅ DESPUÉS (Código limpio autoexplicativo)
const [busqueda, setBusqueda] = useState('')
const [idParaEliminar, setIdParaEliminar] = useState(null)
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Cláusula de guarda inmediata en useEffect para redirigir a /login si el usuario no cuenta con una sesión válida activa.

#### **P4. Evita los números mágicos**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Presencia del número literal 2 en la validación de comparación de elementos.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Número mágico incrustado)
if (objIdsSeleccionados.length === 2) { ... }

// ✅ DESPUÉS (Constante descriptiva)
const LIMITE_MAXIMO_COMPARACION = 2

// Uso en código:
if (idsSeleccionados.length === LIMITE_MAXIMO_COMPARACION) { ... }
```

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Notación húngara generalizada: ClsHistorialPage, strBusqueda, strFiltroSeveridad, strFiltroPlaga, strFechaInicio, strFechaFin, objIdsSeleccionados, objAnalisisLista.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Notación húngara)
function ClsHistorialPage() {
  const [strBusqueda, setStrBusqueda] = useState('')
  const [objIdsSeleccionados, setObjIdsSeleccionados] = useState([])
}

// ✅ DESPUÉS (Nombres idiomáticos y claros)
export default function HistorialPage() {
  const [busqueda, setBusqueda] = useState('')
  const [idsSeleccionados, setIdsSeleccionados] = useState([])
}
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Todo el estado reside en hooks de React y el filtrado se calcula de forma derivada sin mutaciones globales.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** console.error directo al capturar fallos en la eliminación de análisis.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Log a consola en UI)
catch (error) {
  console.error('Error al eliminar:', error)
  setErrorLocal('No se pudo eliminar el registro.')
}

// ✅ DESPUÉS (Manejo estructurado en alerta de interfaz)
catch (error) {
  const mensajeAmigable = error instanceof Error ? error.message : 'No se pudo eliminar el registro seleccionado.'
  setErrorLocal(mensajeAmigable)
}
```

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Distribución ordenada de la cabecera, barra de filtros, panel de comparación y listado de diagnósticos.

---

### 📁 2. components/historial/HistorialFiltros.jsx

#### 📋 Checklist de las 8 Pruebas:
- [x] ✅ **No te repitas (DRY)** *(Cumple)*
- [x] ✅ **Fail Fast** *(Cumple)*
- [x] ✅ **Evita los números mágicos** *(Cumple)*
- [x] ✅ **No uses variables globales** *(Cumple)*
- [x] ✅ **Devuelve valores, no los imprimas** *(Cumple)*
- [x] ✅ **Espacios en blanco para mejor lectura** *(Cumple)*
- [ ] ❌ **Comenta lo necesario** *(No cumple)*
- [ ] ❌ **Utiliza buenos nombres** *(No cumple)*

---

#### 🧪 Detalle de Pruebas y Código Antes / Después:

#### **P1. No te repitas (DRY)**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Centralización de las opciones de filtro de plagas en la constante inmutable OPCIONES_PLAGAS_FILTRO.

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios obvios como // 1. Buscador por texto, // 2. Selector de Severidad, // 3. Selector de Plaga. Requiere JSDoc formal.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios secuenciales redundantes)
// 1. Buscador por texto
// 2. Selector de Severidad
function ClsHistorialFiltros({ ... }) { ... }

// ✅ DESPUÉS (JSDoc formal descriptivo)
/**
 * Barra de herramientas y filtros reactivos para refinar el historial de diagnósticos.
 *
 * @param {Object} props
 * @param {string} props.busqueda - Texto actual del buscador.
 * @param {(valor: string) => void} props.onCambiarBusqueda - Manejador de cambio de texto.
 * @param {string} props.filtroSeveridad - Severidad seleccionada.
 * @param {() => void} props.onLimpiarFiltros - Manejador para restablecer filtros.
 */
export default function HistorialFiltros({ ... }) { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Controles interactivos enlazados directamente a sus callbacks sin estados inconsistentes.

#### **P4. Evita los números mágicos**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** No utiliza literales numéricos arbitrarios.

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Uso de prefijo húngaro en el componente y props: ClsHistorialFiltros, strBusqueda, strFiltroSeveridad, strFechaInicio.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Notación húngara en props)
function ClsHistorialFiltros({
  strBusqueda,
  setStrBusqueda,
  strFiltroSeveridad,
  setStrFiltroSeveridad
}) { ... }

// ✅ DESPUÉS (Nombres limpios e idiomáticos)
export default function HistorialFiltros({
  busqueda,
  onCambiarBusqueda,
  filtroSeveridad,
  onCambiarFiltroSeveridad
}) { ... }
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Componente presentacional puro gobernado por propiedades.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** No realiza llamadas a console.log ni console.error.

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Grilla responsiva de 5 columnas en pantallas grandes con espaciado homogéneo.

---

### 📁 3. components/historial/HistorialLista.jsx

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
* **Hallazgo:** El diccionario de colores de severidad estaba duplicado localmente en lugar de importarse de HistorialComparacion.jsx.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Diccionario duplicado localmente)
const COLORES_SEVERIDAD = {
  leve: 'bg-green-100 text-green-800 border-green-200',
  moderado: 'bg-amber-100 text-amber-800 border-amber-200',
  grave: 'bg-red-100 text-red-800 border-red-200'
}

// ✅ DESPUÉS (Importación centralizada)
import { ESTILOS_BADGE_SEVERIDAD } from './HistorialComparacion'
```

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios triviales como // Alterna la visualizacion de detalles adicionales, // Copiar el enlace. Requiere JSDoc formal.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios de una línea)
// Estado local para ver que tarjeta tiene expandido el detalle
const [strIdExpandido, setStrIdExpandido] = useState(null)

// ✅ DESPUÉS (JSDoc formal)
/**
 * Grilla interactiva de diagnósticos fitosanitarios históricos.
 *
 * @param {Object} props
 * @param {Array<Object>} props.listaAnalisis - Colección de análisis registrados.
 * @param {Array<string>} props.idsSeleccionados - Identificadores marcados para comparación.
 * @param {(ids: Array<string>) => void} props.onCambiarSeleccionComparar - Manejador de selección.
 * @param {(id: string) => Promise<void>} props.onEliminar - Callback de eliminación.
 */
export default function HistorialLista({ ... }) { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Verifica if (typeof window === 'undefined') antes de invocar la API navigator.clipboard y bloquea selecciones que excedan el límite de 2 elementos.

#### **P4. Evita los números mágicos**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Literales 2 (límite de selección) y 2000 (milisegundos del temporizador de aviso de copiado) incrustados en la lógica.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Números mágicos)
if (objIdsSeleccionados.length >= 2) return
setTimeout(() => setStrCopiaExitoId(null), 2000)

// ✅ DESPUÉS (Constantes declaradas al inicio)
const LIMITE_MAXIMO_COMPARACION = 2
const TIEMPO_VISIBILIDAD_AVISO_COPIADO_MS = 2000

// Uso en código:
if (idsSeleccionados.length >= LIMITE_MAXIMO_COMPARACION) return
setTimeout(() => setIdCopiaExitosa(null), TIEMPO_VISIBILIDAD_AVISO_COPIADO_MS)
```

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Notación húngara: ClsHistorialLista, strIdExpandido, strCopiaExitoId, objAnalisis.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Notación húngara)
function ClsHistorialLista({ objAnalisisLista }) {
  const [strIdExpandido, setStrIdExpandido] = useState(null)
  const [strCopiaExitoId, setStrCopiaExitoId] = useState(null)
}

// ✅ DESPUÉS (Nombres idiomáticos y claros)
export default function HistorialLista({ listaAnalisis }) {
  const [idExpandido, setIdExpandido] = useState(null)
  const [idCopiaExitosa, setIdCopiaExitosa] = useState(null)
}
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Estados de expansión y copiado confinados al ciclo de vida del componente.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** console.error presente en el bloque catch al copiar enlace compartido.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (console.error en portapapeles)
.catch((err) => {
  console.error('Error al copiar al portapapeles:', err)
})

// ✅ DESPUÉS (Captura silenciosa controlada sin log en producción)
.catch(() => {
  // Manejo seguro si el navegador bloquea permisos de portapapeles
})
```

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Diseño limpio con animaciones suaves de expansión y tarjetas bien delimitadas.

---

### 📁 4. components/historial/HistorialComparacion.jsx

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
* **Hallazgo:** La lógica de formateo de fecha corta se repetía dos veces para objPrimero y objSegundo.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Formateo repetido manualmente)
const fecha1 = new Date(objPrimero.creado_en).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
const fecha2 = new Date(objSegundo.creado_en).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })

// ✅ DESPUÉS (Función helper reutilizable)
function formatearFechaComparacion(fechaIso) {
  return new Date(fechaIso).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
```

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios obvios como // Ordenar cronologicamente, // Columna Izquierda, // Columna Derecha. Requiere JSDoc formal.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios de una línea)
// Componente para comparar lado a lado dos analisis seleccionados
function ClsHistorialComparacion({ objAnalisis1, objAnalisis2, alCerrar }) { ... }

// ✅ DESPUÉS (JSDoc formal)
/**
 * Componente para comparar lado a lado dos diagnósticos fitosanitarios
 * ordenados cronológicamente para evaluar la evolución de la salud foliar.
 *
 * @param {Object} props
 * @param {Object} props.primerAnalisis - Primer diagnóstico seleccionado.
 * @param {Object} props.segundoAnalisis - Segundo diagnóstico seleccionado.
 * @param {() => void} props.onCerrar - Callback para cerrar el panel de comparación.
 */
export default function HistorialComparacion({ primerAnalisis, segundoAnalisis, onCerrar }) { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Retorna null inmediatamente si falta alguno de los dos análisis seleccionados: if (!primerAnalisis?.id || !segundoAnalisis?.id) return null.

#### **P4. Evita los números mágicos**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** No utiliza números mágicos en el ordenamiento ni en el renderizado.

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Uso de notación húngara: ClsHistorialComparacion, objAnalisis1, objAnalisis2, objPrimero, objSegundo, strFechaPrimero, strFechaSegundo, alCerrar.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Notación húngara)
function ClsHistorialComparacion({ objAnalisis1, objAnalisis2, alCerrar }) {
  const objPrimero = marca1 <= marca2 ? objAnalisis1 : objAnalisis2
  const strFechaPrimero = formatearFecha(objPrimero.creado_en)
}

// ✅ DESPUÉS (Nombres idiomáticos y expresivos)
export default function HistorialComparacion({ primerAnalisis, segundoAnalisis, onCerrar }) {
  const analisisInicial = marca1 <= marca2 ? primerAnalisis : segundoAnalisis
  const fechaInicialFormateada = formatearFechaComparacion(analisisInicial.creado_en)
}
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Objeto de estilos inmutable a nivel de módulo sin variables globales mutables.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Componente presentacional puro sin salidas a consola.

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Comparativa a dos columnas con división visual clara y resumen evolutivo al pie.

---

### 📁 5. hooks/useHistorial.js

#### 📋 Checklist de las 8 Pruebas:
- [x] ✅ **No te repitas (DRY)** *(Cumple)*
- [x] ✅ **Evita los números mágicos** *(Cumple)*
- [x] ✅ **Utiliza buenos nombres** *(Cumple)*
- [x] ✅ **No uses variables globales** *(Cumple)*
- [x] ✅ **Espacios en blanco para mejor lectura** *(Cumple)*
- [ ] ❌ **Comenta lo necesario** *(No cumple)*
- [ ] ❌ **Fail Fast** *(No cumple)*
- [ ] ❌ **Devuelve valores, no los imprimas** *(No cumple)*

---

#### 🧪 Detalle de Pruebas y Código Antes / Después:

#### **P1. No te repitas (DRY)**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Manejo consistente del ciclo de vida de carga (setCargando(true) en inicio y setCargando(false) en finally) para todas las operaciones asíncronas.

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios que solo narran la sintaxis de Supabase (// 1. Obtener la sesion activa, // 2. Consultar la tabla publica analisis). Requiere JSDoc formal.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios paso a paso)
// Funcion para cargar la lista completa de analisis del usuario
async function cargarHistorial() { ... }

// ✅ DESPUÉS (JSDoc formal)
/**
 * Hook personalizado para la gestión y consulta del historial de análisis fitosanitarios.
 */
export function useHistorial() { ... }
```

#### **P3. Fail Fast**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** En eliminarAnalisis no se validaba si el parámetro idAnalisis era una cadena válida antes de solicitar la sesión de Supabase.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Sin validación de parámetro)
async function eliminarAnalisis(idAnalisis) {
  setCargando(true)
  try {
    const { data: { session } } = await supabase.auth.getSession()
    // ...
  }
}

// ✅ DESPUÉS (Cláusula de guarda Fail Fast en primera línea)
async function eliminarAnalisis(idAnalisis) {
  if (!idAnalisis || typeof idAnalisis !== 'string') {
    throw new Error('Identificador de análisis inválido o no proporcionado.')
  }
  setCargando(true)
  try {
    // Continuar con autenticación y DELETE...
  }
}
```

#### **P4. Evita los números mágicos**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** No contiene literales numéricos.

#### **P5. Utiliza buenos nombres**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Funciones y estados claros (cargarHistorial, eliminarAnalisis, errorHistorial, cargando).

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Custom hook con alcance puramente local al componente consumidor.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Presencia de console.error directos en las líneas 56 y 97 antes de lanzar excepciones.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (console.error en capa de datos)
catch (error) {
  console.error('Error en cargarHistorial hook:', error)
  setErrorHistorial(error.message)
  throw error
}

// ✅ DESPUÉS (Estructuración limpia de la excepción)
catch (error) {
  const mensaje = error instanceof Error ? error.message : 'Error inesperado al cargar el historial.'
  setErrorHistorial(mensaje)
  throw new Error(mensaje)
}
```

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Bloques try / catch / finally nítidos e identados uniformemente.

---

## 📋 Checklist General Consolidado de Calidad de Código — RF-05

| ID | Prueba / Principio de Clean Code | Enfoque Evaluado en los Archivos de RF-05 | Estado General | Resultado de Evaluación |
|:---:|---|---|:---:|---|
| **CK-01** | **1. No te repitas (DRY)** | Centralización de ESTILOS_BADGE_SEVERIDAD, constante LIMITE_MAXIMO_COMPARACION y helper formatearFechaComparacion. | ❌ No cumple | Unificar mapa de severidad y límites compartidos. |
| **CK-02** | **2. Comenta lo necesario** | Encabezado obligatorio de 5 campos en cada archivo, especificación JSDoc formal y depuración de comentarios obvios. | ❌ No cumple | Limpiar comentarios redundantes e implementar JSDoc. |
| **CK-03** | **3. Fail Fast** | Cláusulas de guarda para verificación de sesión, validación de idAnalisis en eliminaciones y retorno seguro en comparación. | ❌ No cumple | Añadir guarda de validación en useHistorial.js. |
| **CK-04** | **4. Evita los números mágicos** | Extracción de literales (2, 2000 ms) a constantes declarativas (LIMITE_MAXIMO_COMPARACION, TIEMPO_VISIBILIDAD_AVISO_COPIADO_MS). | ❌ No cumple | Declarar constantes descriptivas al inicio de los módulos. |
| **CK-05** | **5. Utiliza buenos nombres** | Eliminación sistemática de notación húngara (strBusqueda, objIdsSeleccionados, ClsHistorialLista, strIdExpandido). | ❌ No cumple | Renombrar componentes, variables y props a nombres limpios. |
| **CK-06** | **6. No uses variables globales** | Encapsulamiento de estados de filtros, selección y modales dentro de hooks de React y constantes inmutables. | ✅ Cumple | Cumplimiento total en la arquitectura de componentes. |
| **CK-07** | **7. Devuelve valores, no los imprimas** | Supresión de llamadas descontroladas a console.error en hook de historial y portapapeles; retorno de errores estructurados. | ❌ No cumple | Reemplazar logs directos por manejo controlado en UI. |
| **CK-08** | **8. Espacios en blanco para mejor lectura** | Indentación consistente de 2 espacios, separación lógica entre barra de filtros, panel comparativo y grilla de diagnósticos. | ✅ Cumple | Formato y legibilidad visual óptimos en todo el módulo. |

---

## 🛠️ Código Completo Refactorizado (Para tu Aprobación)

A continuación se presentan los códigos completos propuestos para los componentes principales de **RF-05**:

### 1. `components/historial/HistorialFiltros.jsx`

```jsx
// ============================================================
// NOMBRE OBJETO: components/historial/HistorialFiltros.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-05 (Historial de análisis con filtros y comparación)
// DESCRIPCION: Barra de herramientas con filtros reactivos para refinar
//              el historial por texto, severidad, tipo de plaga y fechas.
// ============================================================

import React from 'react'
import { Search, Calendar, SlidersHorizontal, RefreshCw } from 'lucide-react'

export const OPCIONES_PLAGAS_FILTRO = [
  { id: 'todos', etiqueta: 'Todas las plagas' },
  { id: 'Mosca del olivo', etiqueta: 'Mosca del olivo' },
  { id: 'Prays del olivo (Polilla)', etiqueta: 'Prays del olivo' },
  { id: 'Cochinilla tiznada (Saissetia oleae)', etiqueta: 'Cochinilla tiznada' },
  { id: 'Repilo del olivo (Spilocaea oleagina)', etiqueta: 'Repilo del olivo' },
  { id: 'Hoja Sana', etiqueta: 'Hojas Sanas' }
]

/**
 * Barra de herramientas y filtros reactivos para refinar el historial de diagnósticos.
 *
 * @param {Object} props
 * @param {string} props.busqueda - Texto actual del buscador.
 * @param {(valor: string) => void} props.onCambiarBusqueda - Manejador de cambio de texto.
 * @param {string} props.filtroSeveridad - Severidad seleccionada.
 * @param {(valor: string) => void} props.onCambiarFiltroSeveridad - Manejador de severidad.
 * @param {string} props.filtroPlaga - Plaga seleccionada.
 * @param {(valor: string) => void} props.onCambiarFiltroPlaga - Manejador de plaga.
 * @param {string} props.fechaInicio - Fecha de inicio en formato YYYY-MM-DD.
 * @param {(valor: string) => void} props.onCambiarFechaInicio - Manejador de fecha de inicio.
 * @param {string} props.fechaFin - Fecha de término en formato YYYY-MM-DD.
 * @param {(valor: string) => void} props.onCambiarFechaFin - Manejador de fecha de término.
 * @param {() => void} props.onLimpiarFiltros - Manejador para restablecer todos los filtros.
 */
export default function HistorialFiltros({
  busqueda,
  onCambiarBusqueda,
  filtroSeveridad,
  onCambiarFiltroSeveridad,
  filtroPlaga,
  onCambiarFiltroPlaga,
  fechaInicio,
  onCambiarFechaInicio,
  fechaFin,
  onCambiarFechaFin,
  onLimpiarFiltros
}) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-olive-100 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-olive-950">
          <SlidersHorizontal className="w-4 h-4 text-olive-650" />
          <h3 className="text-sm font-bold">Herramientas de Filtrado</h3>
        </div>
        <button
          type="button"
          onClick={onLimpiarFiltros}
          className="flex items-center gap-1.5 text-xs font-semibold text-olive-600 hover:text-olive-800 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Limpiar filtros
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="relative">
          <label htmlFor="busquedaInput" className="sr-only">Buscar por plaga o notas</label>
          <Search className="absolute left-3 top-3 w-4 h-4 text-olive-400" />
          <input
            id="busquedaInput"
            type="text"
            placeholder="Buscar por notas o plaga..."
            value={busqueda}
            onChange={(e) => onCambiarBusqueda(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-xs bg-olive-50/20 text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none placeholder-olive-450"
          />
        </div>

        <div>
          <label htmlFor="severidadSelect" className="sr-only">Nivel de Severidad</label>
          <select
            id="severidadSelect"
            value={filtroSeveridad}
            onChange={(e) => onCambiarFiltroSeveridad(e.target.value)}
            className="w-full p-2.5 text-xs bg-white text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none"
          >
            <option value="todos">Cualquier severidad</option>
            <option value="leve">Leve</option>
            <option value="moderado">Moderado</option>
            <option value="grave">Grave</option>
          </select>
        </div>

        <div>
          <label htmlFor="plagaSelect" className="sr-only">Tipo de Plaga</label>
          <select
            id="plagaSelect"
            value={filtroPlaga}
            onChange={(e) => onCambiarFiltroPlaga(e.target.value)}
            className="w-full p-2.5 text-xs bg-white text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none"
          >
            {OPCIONES_PLAGAS_FILTRO.map((plaga) => (
              <option key={plaga.id} value={plaga.id}>
                {plaga.etiqueta}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <label htmlFor="fechaInicioInput" className="sr-only">Fecha Inicio</label>
          <Calendar className="absolute left-3 top-3 w-4 h-4 text-olive-400 pointer-events-none" />
          <input
            id="fechaInicioInput"
            type="date"
            placeholder="Fecha de inicio"
            value={fechaInicio}
            onChange={(e) => onCambiarFechaInicio(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-xs bg-olive-50/20 text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none"
          />
        </div>

        <div className="relative">
          <label htmlFor="fechaFinInput" className="sr-only">Fecha Fin</label>
          <Calendar className="absolute left-3 top-3 w-4 h-4 text-olive-400 pointer-events-none" />
          <input
            id="fechaFinInput"
            type="date"
            placeholder="Fecha de término"
            value={fechaFin}
            onChange={(e) => onCambiarFechaFin(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-xs bg-olive-50/20 text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  )
}
```

---

### 2. `components/historial/HistorialComparacion.jsx`

```jsx
// ============================================================
// NOMBRE OBJETO: components/historial/HistorialComparacion.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-05 (Historial de análisis con filtros y comparación)
// DESCRIPCION: Panel para comparar lado a lado dos diagnósticos
//              fitosanitarios organizados de forma cronológica.
// ============================================================

import React from 'react'
import { X, Calendar, Activity, AlertTriangle } from 'lucide-react'

export const ESTILOS_BADGE_SEVERIDAD = {
  leve: 'bg-green-100 text-green-800 border-green-200',
  moderado: 'bg-amber-100 text-amber-800 border-amber-200',
  grave: 'bg-red-100 text-red-800 border-red-200'
}

export const LIMITE_MAXIMO_COMPARACION = 2

/**
 * Formatea una fecha ISO a una representación localizada corta en español.
 *
 * @param {string} fechaIso - Cadena de fecha en formato ISO.
 * @returns {string} Fecha formateada (ej. 24 ago 2026).
 */
export function formatearFechaComparacion(fechaIso) {
  return new Date(fechaIso).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

/**
 * Componente para comparar lado a lado dos diagnósticos fitosanitarios
 * ordenados cronológicamente para evaluar la evolución de la salud foliar.
 *
 * @param {Object} props
 * @param {Object} props.primerAnalisis - Primer diagnóstico seleccionado.
 * @param {Object} props.segundoAnalisis - Segundo diagnóstico seleccionado.
 * @param {() => void} props.onCerrar - Callback para cerrar el panel de comparación.
 */
export default function HistorialComparacion({
  primerAnalisis,
  segundoAnalisis,
  onCerrar
}) {
  if (!primerAnalisis?.id || !segundoAnalisis?.id) return null

  const marcaTiempo1 = new Date(primerAnalisis.creado_en).getTime()
  const marcaTiempo2 = new Date(segundoAnalisis.creado_en).getTime()

  const analisisInicial = marcaTiempo1 <= marcaTiempo2 ? primerAnalisis : segundoAnalisis
  const analisisSeguimiento = marcaTiempo1 <= marcaTiempo2 ? segundoAnalisis : primerAnalisis

  const fechaInicialFormateada = formatearFechaComparacion(analisisInicial.creado_en)
  const fechaSeguimientoFormateada = formatearFechaComparacion(analisisSeguimiento.creado_en)

  const plagaInicial = analisisInicial.plaga_corregida || analisisInicial.plaga_detectada
  const plagaSeguimiento = analisisSeguimiento.plaga_corregida || analisisSeguimiento.plaga_detectada

  return (
    <div className="bg-white rounded-2xl border border-olive-200 shadow-lg overflow-hidden animate-fadeIn">
      <div className="bg-olive-800 px-6 py-4 flex items-center justify-between text-white">
        <div className="space-y-0.5">
          <h3 className="text-base font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-olive-200" />
            Comparación Visual y Evolutiva
          </h3>
          <p className="text-[11px] text-olive-200">
            Analizando cambios foliares registrados en distintas fechas de evaluación.
          </p>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          className="p-1.5 hover:bg-olive-750 text-white rounded-lg transition-colors cursor-pointer"
          title="Cerrar comparación"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-olive-100">
        <div className="space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-olive-400 bg-olive-50 px-2 py-0.5 rounded border border-olive-100">
                Punto Inicial
              </span>
              <span className="text-xs font-bold text-olive-650 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {fechaInicialFormateada}
              </span>
            </div>

            <div className="aspect-square md:aspect-[4/3] max-h-72 w-full rounded-xl bg-olive-50 border border-olive-150 overflow-hidden shadow-sm">
              <img
                src={analisisInicial.imagen_url}
                alt="Estado Anterior"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold text-olive-400 uppercase tracking-widest block">
                Resultado
              </span>
              <h4 className="text-lg font-bold text-olive-950">
                {plagaInicial}
              </h4>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${
                  ESTILOS_BADGE_SEVERIDAD[analisisInicial.severidad] || 'bg-gray-100 text-gray-800'
                }`}>
                  Severidad {analisisInicial.severidad}
                </span>
                <span className="text-[11px] text-olive-600 font-semibold">
                  Confianza: {Number(analisisInicial.confianza).toFixed(1)}%
                </span>
              </div>
            </div>

            <hr className="border-olive-50" />

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-olive-400 uppercase tracking-widest block">
                Notas de campo
              </span>
              <p className="text-xs text-olive-750 leading-relaxed italic bg-olive-50/20 p-2.5 rounded-lg border border-olive-50">
                {analisisInicial.notas || 'Sin notas registradas.'}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 md:pt-0 md:pl-8 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-150">
                Seguimiento
              </span>
              <span className="text-xs font-bold text-olive-650 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {fechaSeguimientoFormateada}
              </span>
            </div>

            <div className="aspect-square md:aspect-[4/3] max-h-72 w-full rounded-xl bg-olive-50 border border-olive-150 overflow-hidden shadow-sm">
              <img
                src={analisisSeguimiento.imagen_url}
                alt="Estado Reciente"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold text-olive-400 uppercase tracking-widest block">
                Resultado
              </span>
              <h4 className="text-lg font-bold text-olive-950">
                {plagaSeguimiento}
              </h4>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${
                  ESTILOS_BADGE_SEVERIDAD[analisisSeguimiento.severidad] || 'bg-gray-100 text-gray-800'
                }`}>
                  Severidad {analisisSeguimiento.severidad}
                </span>
                <span className="text-[11px] text-olive-600 font-semibold">
                  Confianza: {Number(analisisSeguimiento.confianza).toFixed(1)}%
                </span>
              </div>
            </div>

            <hr className="border-olive-50" />

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-olive-400 uppercase tracking-widest block">
                Notas de campo
              </span>
              <p className="text-xs text-olive-750 leading-relaxed italic bg-olive-50/20 p-2.5 rounded-lg border border-olive-50">
                {analisisSeguimiento.notas || 'Sin notas registradas.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-olive-50/50 px-6 py-4 border-t border-olive-100 flex items-center gap-3 text-xs text-olive-750">
        <AlertTriangle className="w-4 h-4 text-olive-650 flex-shrink-0" />
        <span>
          Evaluando del <strong>{fechaInicialFormateada}</strong> al <strong>{fechaSeguimientoFormateada}</strong>: 
          {analisisInicial.plaga_detectada === analisisSeguimiento.plaga_detectada 
            ? ` La condición fitosanitaria se mantiene (${analisisInicial.plaga_detectada}). Verifique el cambio de severidad de ${analisisInicial.severidad.toUpperCase()} a ${analisisSeguimiento.severidad.toUpperCase()} para determinar la efectividad del tratamiento.` 
            : ` Se observa transición de diagnóstico: varió de ${analisisInicial.plaga_detectada} a ${analisisSeguimiento.plaga_detectada}.`}
        </span>
      </div>
    </div>
  )
}
```

---

### 3. `components/historial/HistorialLista.jsx`

```jsx
// ============================================================
// NOMBRE OBJETO: components/historial/HistorialLista.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-05 (Historial de análisis con filtros y comparación)
// DESCRIPCION: Cuadrícula interactiva de diagnósticos con expansión
//              de detalles, exportación a PDF, enlace compartido y selección.
// ============================================================

import React, { useState } from 'react'
import { FileText, Share2, Trash2, Eye, EyeOff, Check } from 'lucide-react'
import { generarPDF } from '@/lib/pdf'
import { ESTILOS_BADGE_SEVERIDAD, LIMITE_MAXIMO_COMPARACION } from './HistorialComparacion'

const TIEMPO_VISIBILIDAD_AVISO_COPIADO_MS = 2000

/**
 * Grilla interactiva de diagnósticos fitosanitarios históricos.
 *
 * @param {Object} props
 * @param {Array<Object>} props.listaAnalisis - Colección de análisis registrados.
 * @param {Array<string>} props.idsSeleccionados - Identificadores marcados para comparación.
 * @param {(ids: Array<string>) => void} props.onCambiarSeleccionComparar - Manejador de selección.
 * @param {(id: string) => Promise<void>} props.onEliminar - Callback de eliminación.
 * @param {string} [props.nombreUsuario='Agricultor'] - Nombre del titular para reportes PDF.
 */
export default function HistorialLista({
  listaAnalisis,
  idsSeleccionados,
  onCambiarSeleccionComparar,
  onEliminar,
  nombreUsuario = 'Agricultor'
}) {
  const [idExpandido, setIdExpandido] = useState(null)
  const [idCopiaExitosa, setIdCopiaExitosa] = useState(null)

  function alternarExpansion(id) {
    setIdExpandido((previo) => (previo === id ? null : id))
  }

  function copiarEnlaceCompartido(id) {
    if (typeof window === 'undefined') return

    const urlCompartido = `${window.location.origin}/analisis/compartido/${id}`
    navigator.clipboard
      .writeText(urlCompartido)
      .then(() => {
        setIdCopiaExitosa(id)
        setTimeout(() => setIdCopiaExitosa(null), TIEMPO_VISIBILIDAD_AVISO_COPIADO_MS)
      })
      .catch(() => {})
  }

  function manejarCheckboxComparacion(id, marcado) {
    if (marcado) {
      if (idsSeleccionados.length >= LIMITE_MAXIMO_COMPARACION) {
        return
      }
      onCambiarSeleccionComparar([...idsSeleccionados, id])
    } else {
      onCambiarSeleccionComparar(idsSeleccionados.filter((item) => item !== id))
    }
  }

  if (listaAnalisis.length === 0) {
    return (
      <div className="text-center py-16 bg-white border border-olive-100 rounded-2xl shadow-glass space-y-3">
        <p className="text-sm font-semibold text-olive-500">
          No se encontraron diagnósticos registrados en tu historial.
        </p>
        <p className="text-xs text-olive-400">
          Intenta ajustar los criterios de los filtros o realiza un nuevo análisis desde el panel.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 w-full">
      {listaAnalisis.map((analisis) => {
        const plagaNombre = analisis.plaga_corregida || analisis.plaga_detectada
        const estaExpandido = idExpandido === analisis.id
        const estaSeleccionado = idsSeleccionados.includes(analisis.id)
        const seleccionBloqueada = !estaSeleccionado && idsSeleccionados.length >= LIMITE_MAXIMO_COMPARACION

        const fechaFormateada = new Date(analisis.creado_en).toLocaleDateString('es-ES', {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        })

        return (
          <div
            key={analisis.id}
            className={`bg-white rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md ${
              estaExpandido ? 'border-olive-300 ring-1 ring-olive-100' : 'border-olive-100'
            }`}
          >
            <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0 w-full sm:w-auto">
                <div className="flex items-center justify-center">
                  <input
                    type="checkbox"
                    checked={estaSeleccionado}
                    disabled={seleccionBloqueada}
                    onChange={(e) => manejarCheckboxComparacion(analisis.id, e.target.checked)}
                    className="w-4.5 h-4.5 text-olive-550 border-olive-350 rounded-sm focus:ring-olive-500 cursor-pointer disabled:cursor-not-allowed"
                    title={seleccionBloqueada ? 'Máximo 2 análisis para comparar' : 'Seleccionar para comparar'}
                  />
                </div>

                <div className="w-16 h-16 rounded-xl bg-olive-50 border border-olive-150 overflow-hidden flex-shrink-0">
                  <img
                    src={analisis.imagen_url}
                    alt="Miniatura análisis"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-base font-bold text-olive-950 break-words whitespace-normal leading-snug">
                      {plagaNombre}
                    </h4>
                    {analisis.plaga_corregida && (
                      <span className="text-[9px] font-bold bg-earth-50 text-earth-700 border border-earth-150 px-2 py-0.5 rounded-full shrink-0">
                        Corregido
                      </span>
                    )}
                  </div>

                  <span className="block text-xs text-olive-400 font-medium">
                    {fechaFormateada}
                  </span>

                  <div className="flex items-center gap-2 mt-1 sm:hidden">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider shrink-0 ${
                      ESTILOS_BADGE_SEVERIDAD[analisis.severidad] || 'bg-gray-50 text-gray-700 border-gray-200'
                    }`}>
                      {analisis.severidad}
                    </span>
                    <span className="text-[10px] text-olive-650 font-bold bg-olive-50/80 px-2 py-0.5 rounded border border-olive-100/50">
                      {Number(analisis.confianza).toFixed(1)}% Confianza
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto border-t border-olive-100/60 pt-3 sm:pt-0 sm:border-0">
                <div className="text-right hidden sm:block">
                  <span className="block text-xs font-bold text-olive-850">
                    {Number(analisis.confianza).toFixed(1)}%
                  </span>
                  <span className="text-[10px] text-olive-400 font-semibold uppercase tracking-wider">
                    Confianza
                  </span>
                </div>

                <span className={`hidden sm:inline-block px-2.5 py-1 rounded-full text-xs font-bold border uppercase tracking-wider shrink-0 ${
                  ESTILOS_BADGE_SEVERIDAD[analisis.severidad] || 'bg-gray-50 text-gray-700 border-gray-200'
                }`}>
                  {analisis.severidad}
                </span>

                <div className="flex items-center justify-between sm:justify-end gap-1 w-full sm:w-auto sm:border-l sm:border-olive-100 sm:pl-3">
                  <button
                    type="button"
                    onClick={() => alternarExpansion(analisis.id)}
                    className="p-2.5 sm:p-2 text-olive-600 hover:text-olive-900 hover:bg-olive-50 rounded-lg transition-colors cursor-pointer"
                    title={estaExpandido ? 'Ocultar detalles' : 'Ver recomendaciones y notas'}
                  >
                    {estaExpandido ? <EyeOff className="w-4.5 h-4.5 sm:w-4 sm:h-4" /> : <Eye className="w-4.5 h-4.5 sm:w-4 sm:h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => generarPDF(analisis, nombreUsuario)}
                    className="p-2.5 sm:p-2 text-olive-650 hover:text-olive-950 hover:bg-olive-50 rounded-lg transition-colors cursor-pointer"
                    title="Exportar a PDF"
                  >
                    <FileText className="w-4.5 h-4.5 sm:w-4 sm:h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => copiarEnlaceCompartido(analisis.id)}
                    className={`p-2.5 sm:p-2 rounded-lg transition-colors cursor-pointer relative ${
                      idCopiaExitosa === analisis.id
                        ? 'text-green-600 bg-green-50 hover:bg-green-100'
                        : 'text-olive-655 hover:text-olive-950 hover:bg-olive-50'
                    }`}
                    title="Copiar enlace para compartir"
                  >
                    {idCopiaExitosa === analisis.id ? <Check className="w-4.5 h-4.5 sm:w-4 sm:h-4" /> : <Share2 className="w-4.5 h-4.5 sm:w-4 sm:h-4" />}
                    {idCopiaExitosa === analisis.id && (
                      <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-green-600 text-white text-[9px] px-2 py-0.5 rounded shadow-sm whitespace-nowrap z-10 animate-bounce">
                        ¡Copiado!
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onEliminar(analisis.id)}
                    className="p-2.5 sm:p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Eliminar del historial"
                  >
                    <Trash2 className="w-4.5 h-4.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            </div>

            {estaExpandido && (
              <div className="px-6 pb-6 border-t border-olive-50/50 bg-olive-50/20 rounded-b-2xl space-y-4 pt-4 animate-fadeIn">
                {analisis.descripcion && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-olive-400 uppercase tracking-widest">
                      Síntomas Observados
                    </span>
                    <p className="text-xs text-olive-800 leading-relaxed bg-white p-3 rounded-xl border border-olive-100">
                      {analisis.descripcion}
                    </p>
                  </div>
                )}

                {analisis.notas && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-olive-400 uppercase tracking-widest">
                      Notas de Campo Registradas
                    </span>
                    <p className="text-xs text-olive-850 leading-relaxed bg-amber-50/40 p-3 rounded-xl border border-amber-100/60 italic">
                      {analisis.notas}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
```
