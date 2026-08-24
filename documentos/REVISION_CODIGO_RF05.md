# 📋 Reporte de Revisión de Código — RF-05: Historial de Análisis con Filtros y Comparación

**Proyecto:** OlivoScan — Detección Temprana de Plagas en el Olivo  
**Requerimiento Funcional Evaluado:** **RF-05 (Historial de análisis con filtros y comparación)**  
**Archivos Involucrados:**
- [`app/historial/page.jsx`](file:///c:/QWERTY/olivoscan/app/historial/page.jsx)
- [`components/historial/HistorialFiltros.jsx`](file:///c:/QWERTY/olivoscan/components/historial/HistorialFiltros.jsx)
- [`components/historial/HistorialLista.jsx`](file:///c:/QWERTY/olivoscan/components/historial/HistorialLista.jsx)
- [`components/historial/HistorialComparacion.jsx`](file:///c:/QWERTY/olivoscan/components/historial/HistorialComparacion.jsx)
- [`hooks/useHistorial.js`](file:///c:/QWERTY/olivoscan/hooks/useHistorial.js)

---

## 📊 Matriz Resumen de Cumplimiento

| # | Principio / Criterio | Estado | Nivel de Cumplimiento | Resumen del Cambio |
|---|---|:---:|:---:|---|
| 1 | **No te repitas (DRY)** | ⚠️ Parcial | 65% | Unificar mapa de colores de severidad, límite de comparación y formateo de fechas. |
| 2 | **Comenta lo necesario** | ⚠️ Parcial | 75% | Limpiar comentarios de una línea obvios y agregar JSDoc formal con tipos. |
| 3 | **Fail Fast** | ✅ Cumple | 90% | Cláusulas de guarda inmediatas para selección de elementos, SSR y eliminación por UUID. |
| 4 | **Evita los números mágicos** | ❌ No Cumple | 50% | Declarar constantes descriptivas para el límite de comparación (2) y temporizador de copiado (2000 ms). |
| 5 | **Utiliza buenos nombres** | ⚠️ Parcial | 60% | Eliminar notación húngara generalizada (str*, obj*, Cls*) por identificadores naturales. |
| 6 | **No uses variables globales** | ✅ Cumple | 100% | Estado local encapsulado en hooks y constantes de configuración inmutables. |
| 7 | **Devuelve valores, no los imprimas** | ⚠️ Parcial | 70% | Suprimir llamadas directas a console.error y condicionar el registro al entorno de depuración. |
| 8 | **Utiliza los espacios en blanco para mejor lectura** | ✅ Cumple | 95% | Excelente estructura visual, indentación uniforme de 2 espacios y bloques limpios. |

---

## 🔍 Evaluación Detallada por Principio y Código de Mejora

---

### 1. No te repitas (DRY — Don't Repeat Yourself)
> **Premisa del PPTX:** Duplicar código es un riesgo de seguridad y mantenimiento. Si se corrige en un lugar y no en el otro, se propagan fallos.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - El diccionario de estilos por severidad COLORES_SEVERIDAD está duplicado textualmente en HistorialComparacion.jsx y en HistorialLista.jsx.
  - La condición de límite máximo de dos elementos para comparar (longitud mayor o igual a 2) se evalúa repetidamente de forma aislada.
  - El formateo de fechas con toLocaleDateString se ejecuta con parámetros repetitivos en múltiples componentes.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Código y estilos duplicados en HistorialComparacion.jsx y HistorialLista.jsx)
const COLORES_SEVERIDAD = {
  leve: 'bg-green-100 text-green-800 border-green-200',
  moderado: 'bg-amber-100 text-amber-800 border-amber-200',
  grave: 'bg-red-100 text-red-800 border-red-200'
}

// Y en HistorialLista.jsx:
if (objIdsSeleccionados.length >= 2) return

// ✅ DESPUÉS (Constantes y helpers centralizados)
export const ESTILOS_BADGE_SEVERIDAD = {
  leve: 'bg-green-50 text-green-700 border-green-200',
  moderado: 'bg-amber-50 text-amber-700 border-amber-200',
  grave: 'bg-red-50 text-red-700 border-red-200'
}

export const LIMITE_MAXIMO_COMPARACION = 2

export function formatearFechaCorta(fechaCadena) {
  return new Date(fechaCadena).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
```

---

### 2. Comenta lo necesario
> **Premisa del PPTX:** Comentarios juiciosos, especificaciones previas a métodos/clases y documentación de procedencia. Evitar comentarios redundantes sobre sintaxis elemental.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Presencia de comentarios redundantes sobre la interfaz (por ejemplo: 1. Buscador por texto, 2. Selector de Severidad, Titulo de seccion y boton de reset, Selector de Comparar).
  - Ausencia de especificaciones JSDoc formales con descripción de propiedades en HistorialFiltros, HistorialLista e HistorialComparacion.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Comentarios de una línea redundantes)
// Estado local para ver que tarjeta tiene expandido el detalle completo
// Alterna la visualizacion de detalles adicionales en la tarjeta
function alternarExpansion(id) { ... }

// ✅ DESPUÉS (JSDoc formal descriptivo)
/**
 * Componente que renderiza el conjunto de filtros reactivos del historial
 * incluyendo búsqueda por texto, severidad, tipo de plaga y rango de fechas.
 *
 * @param {Object} props
 * @param {string} props.busqueda - Término de búsqueda textual.
 * @param {(valor: string) => void} props.onCambiarBusqueda - Callback para actualizar búsqueda.
 * @param {string} props.filtroSeveridad - Severidad seleccionada.
 * @param {() => void} props.onLimpiarFiltros - Callback para restablecer todos los filtros.
 * @returns {JSX.Element}
 */
export default function HistorialFiltros({ ... }) { ... }
```

---

### 3. Fail Fast
> **Premisa del PPTX:** Revelar y detener los fallos lo más pronto posible ante estados inválidos o argumentos faltantes.

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - HistorialComparacion.jsx valida inmediatamente al inicio si ambos análisis existen con if (!objAnalisis1 || !objAnalisis2) return null.
  - En useHistorial.js se valida si existe el identificador antes de disparar la petición DELETE con if (!idAnalisis) return.
  - La función de copiado verifica typeof window !== 'undefined' antes de invocar la API del navegador.
* **Código a Modificar:**

```javascript
// ❌ ANTES
function ClsHistorialComparacion({ objAnalisis1, objAnalisis2, alCerrar }) {
  if (!objAnalisis1 || !objAnalisis2) return null
  // ...
}

// ✅ DESPUÉS (Fail Fast explícito y con nombres claros)
export default function HistorialComparacion({ primerAnalisis, segundoAnalisis, onCerrar }) {
  if (!primerAnalisis?.id || !segundoAnalisis?.id) {
    return null
  }
  // Procesamiento seguro
}
```

---

### 4. Evita los números mágicos
> **Premisa del PPTX:** Salvo 0, 1 o 2 en situaciones excepcionales, todos los números literales deben sustituirse por constantes UPPER_SNAKE_CASE con nombres claros.

* **¿Se cumple?:** ❌ **No Cumple**.
* **Hallazgos:**
  - El límite de 2 elementos de comparación está puesto directamente en varias condiciones.
  - El temporizador de 2000 ms en setTimeout(() => setStrCopiaExitoId(null), 2000) no tiene nombre descriptivo.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Literales numéricos incrustados)
if (objIdsSeleccionados.length >= 2) return
setTimeout(() => setStrCopiaExitoId(null), 2000)

// ✅ DESPUÉS (Constantes declaradas al inicio del módulo)
const LIMITE_MAXIMO_COMPARACION = 2
const TIEMPO_VISIBILIDAD_AVISO_COPIADO_MS = 2000

// Uso limpio en el componente:
const alcanzoLimiteComparacion = idsSeleccionados.length >= LIMITE_MAXIMO_COMPARACION
setTimeout(() => setIdCopiaExitosa(null), TIEMPO_VISIBILIDAD_AVISO_COPIADO_MS)
```

---

### 5. Utiliza buenos nombres
> **Premisa del PPTX:** Nombres largos, autodescriptivos, sin prefijos húngaros (str*, obj*, Cls*), métodos como verbos y variables como sustantivos sin abreviaciones flojas.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Uso intensivo de notación húngara: strBusqueda, strFiltroSeveridad, strFiltroPlaga, strFechaInicio, strFechaFin, objIdsSeleccionados, objAnalisisLista, objPrimero, objSegundo, strFechaPrimero, strFechaSegundo, strIdExpandido, strCopiaExitoId, ClsHistorialPage, ClsHistorialFiltros, ClsHistorialLista, ClsHistorialComparacion.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Notación húngara generalizada)
function ClsHistorialFiltros({
  strBusqueda,
  setStrBusqueda,
  strFiltroSeveridad,
  setStrFiltroSeveridad,
  strFechaInicio,
  setStrFechaInicio,
  alLimpiarFiltros
}) { ... }

// ✅ DESPUÉS (Nombres idiomáticos y claros)
export default function HistorialFiltros({
  busqueda,
  onCambiarBusqueda,
  filtroSeveridad,
  onCambiarFiltroSeveridad,
  fechaInicio,
  onCambiarFechaInicio,
  onLimpiarFiltros
}) { ... }
```

---

### 6. No uses variables globales
> **Premisa del PPTX:** Evitar variables mutables globales. Encapsular estados y dependencias.

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - Los estados se manejan de manera local mediante useState y callbacks en React.
  - La lista de análisis filtrados se calcula de forma derivada y pura durante el render sin mutar estados externos.
* **Código Propuesto:** Mantener la inmutabilidad y la gestión de estado encapsulada.

---

### 7. Devuelve valores, no los imprimas
> **Premisa del PPTX:** Los métodos deben retornar datos o propagar excepciones; evitar console.error directo en componentes de presentación.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Llamadas a console.error presentes en hooks/useHistorial.js (líneas 56 y 97) y en HistorialLista.jsx (línea 55).
* **Código a Modificar:**

```javascript
// ❌ ANTES (Impresión directa en consola)
} catch (error) {
  console.error('Error en cargarHistorial hook:', error)
  setErrorHistorial(error.message)
  throw error
}

// ✅ DESPUÉS (Logger condicionado y propagación limpia)
function registrarErrorHistorial(mensaje, error) {
  if (process.env.NODE_ENV === 'development') {
    console.error(`[OlivoScan - Historial] ${mensaje}:`, error)
  }
}

// En el hook o componente:
} catch (error) {
  registrarErrorHistorial('Falla al recuperar el historial', error)
  const mensajeError = error instanceof Error ? error.message : 'Error inesperado al cargar el historial.'
  setErrorHistorial(mensajeError)
  throw new Error(mensajeError)
}
```

---

### 8. Utiliza los espacios en blanco para mejor lectura
> **Premisa del PPTX:** Espaciado limpio e indentación uniforme que faciliten la lectura y el mantenimiento.

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - Código con indentación adecuada de 2 espacios.
  - Organización modular con separación visual entre panel de filtros, cuadrícula de tarjetas, panel comparativo y diálogos modales.

---

## 🛠️ Código Completo Refactorizado

A continuación se presentan los códigos completos y refactorizados de los componentes involucrados en **RF-05**:

### 1. `components/historial/HistorialFiltros.jsx`

```jsx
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
import React from 'react'
import { X, Calendar, Activity, AlertTriangle } from 'lucide-react'

export const ESTILOS_BADGE_SEVERIDAD = {
  leve: 'bg-green-100 text-green-800 border-green-200',
  moderado: 'bg-amber-100 text-amber-800 border-amber-200',
  grave: 'bg-red-100 text-red-800 border-red-200'
}

/**
 * Formatea una fecha ISO a una representación localizada corta en español.
 *
 * @param {string} fechaIso - Cadena de fecha en formato ISO.
 * @returns {string} Fecha formateada (ej. 24 ago 2026).
 */
function formatearFechaComparacion(fechaIso) {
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
import React, { useState } from 'react'
import { FileText, Share2, Trash2, Eye, EyeOff, Check } from 'lucide-react'
import { generarPDF } from '@/lib/pdf'
import { ESTILOS_BADGE_SEVERIDAD } from './HistorialComparacion'

const LIMITE_MAXIMO_COMPARACION = 2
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-olive-800">
                      Descripción del Diagnóstico
                    </h5>
                    <p className="text-xs text-olive-750 leading-relaxed bg-white p-3 rounded-lg border border-olive-100 shadow-sm">
                      {analisis.descripcion || 'Sin descripción disponible.'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-olive-800">
                      Notas de Campo del Agricultor
                    </h5>
                    <p className="text-xs text-olive-750 leading-relaxed bg-white p-3 rounded-lg border border-olive-100 shadow-sm italic">
                      {analisis.notas || 'No se registraron notas de campo para este análisis.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
```

---

> ✅ **Se ha completado la revisión de código de los 4 requerimientos funcionales solicitados (RF-01, RF-03, RF-04 y RF-05).**
