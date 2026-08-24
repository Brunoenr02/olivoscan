# 📋 Reporte de Revisión de Código — RF-04: Recomendación de Tratamiento y Catálogo Fitosanitario

**Proyecto:** OlivoScan — Detección Temprana de Plagas en el Olivo  
**Requerimiento Funcional Evaluado:** **RF-04 (Recomendación de tratamiento y catálogo fitosanitario)**  
**Archivos Involucrados:**
- [`components/analisis/AnalisisRecomendacionTratamiento.jsx`](file:///c:/QWERTY/olivoscan/components/analisis/AnalisisRecomendacionTratamiento.jsx)
- [`components/catalogo/CatalogoFichaPlaga.jsx`](file:///c:/QWERTY/olivoscan/components/catalogo/CatalogoFichaPlaga.jsx)
- [`components/catalogo/CatalogoAlertaEstacional.jsx`](file:///c:/QWERTY/olivoscan/components/catalogo/CatalogoAlertaEstacional.jsx)
- [`app/catalogo/page.jsx`](file:///c:/QWERTY/olivoscan/app/catalogo/page.jsx)
- [`app/api/catalogo/route.js`](file:///c:/QWERTY/olivoscan/app/api/catalogo/route.js)

---

## 📊 Matriz Resumen de Cumplimiento

| # | Principio / Criterio | Estado | Nivel de Cumplimiento | Resumen del Cambio |
|---|---|:---:|:---:|---|
| 1 | **No te repitas (DRY)** | ⚠️ Parcial | 65% | Centralizar la lista de meses y unificar la lógica de riesgo y desplazamiento del formulario. |
| 2 | **Comenta lo necesario** | ⚠️ Parcial | 75% | Depurar comentarios redundantes y documentar especificaciones formales con JSDoc. |
| 3 | **Fail Fast** | ✅ Cumple | 85% | Cláusulas de guarda tempranas en parseo de texto y validación de campos obligatorios. |
| 4 | **Evita los números mágicos** | ❌ No Cumple | 50% | Extraer constantes para longitud de abreviaturas, temporizadores y límites de parseo. |
| 5 | **Utiliza buenos nombres** | ⚠️ Parcial | 70% | Eliminar prefijos Cls y abreviaturas genéricas como p, abrev o prev por nombres autodescriptivos. |
| 6 | **No uses variables globales** | ✅ Cumple | 100% | Estado completamente encapsulado en componentes funcionales y constantes inmutables. |
| 7 | **Devuelve valores, no los imprimas** | ⚠️ Parcial | 70% | Evitar console.error en producción y estructurar respuestas con manejo de excepciones. |
| 8 | **Utiliza los espacios en blanco para mejor lectura** | ✅ Cumple | 95% | Estructura visual clara, indentación uniforme de 2 espacios y bloques bien delimitados. |

---

## 🔍 Evaluación Detallada por Principio y Código de Mejora

---

### 1. No te repitas (DRY — Don't Repeat Yourself)
> **Premisa del PPTX:** Duplicar código es un riesgo de seguridad y mantenimiento. Si se corrige en un lugar y no en el otro, se propagan fallos.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - El arreglo con los doce meses del año está declarado de forma idéntica y duplicada en tres archivos: CatalogoFichaPlaga.jsx, CatalogoAlertaEstacional.jsx y app/catalogo/page.jsx (como MESES_TODOS).
  - En la página de catálogo (app/catalogo/page.jsx), el código para hacer scroll automático hacia el inicio del formulario tras un error o éxito se repite cuatro veces en diferentes ramas de ejecución.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Lista de meses duplicada en múltiples archivos)
// En CatalogoFichaPlaga.jsx:
const MESES_ANIO = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

// En CatalogoAlertaEstacional.jsx:
const MESES_ANIO = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

// En app/catalogo/page.jsx:
const MESES_TODOS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

// ✅ DESPUÉS (Centralizado en una constante compartida)
export const MESES_DEL_ANIO = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

// Función helper reutilizable para scroll suave al formulario:
function desplazarAlInicioFormulario(idElemento = 'form-edicion-plaga') {
  const elemento = document.getElementById(idElemento)
  if (elemento) {
    elemento.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
```

---

### 2. Comenta lo necesario
> **Premisa del PPTX:** Comentarios juiciosos, especificaciones previas a métodos/clases y documentación de procedencia. Evitar comentarios redundantes sobre sintaxis elemental.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Presencia de comentarios que solo narran la sintaxis obvia (por ejemplo: Lado izquierdo: Titulo e informacion contextual, Control de Pestañas, Agregar o remover un mes del listado de riesgo).
  - Ausencia de especificaciones JSDoc formales con tipos y descripción de propiedades en parsearRecomendacion y en los componentes de catálogo.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Comentarios obvios de una sola línea)
// Control de Pestañas
// Contenido Dinamico
// Calendario de Riesgo Estacional
function ClsCatalogoFichaPlaga({ plaga, esAdmin = false, onEditar, onEliminar }) { ... }

// ✅ DESPUÉS (JSDoc formal descriptivo)
/**
 * Tarjeta interactiva para la visualización detallada de una plaga del catálogo.
 * Permite explorar síntomas, condiciones de desarrollo, tratamientos diferenciados
 * y el calendario de riesgo estacional.
 *
 * @param {Object} props
 * @param {Object} props.plaga - Objeto con los datos fitosanitarios de la plaga.
 * @param {boolean} [props.esAdmin=false] - Indica si el usuario cuenta con permisos de edición.
 * @param {(plaga: Object) => void} [props.onEditar] - Callback para abrir modal de edición.
 * @param {(plaga: Object) => void} [props.onEliminar] - Callback para confirmar eliminación.
 * @returns {JSX.Element}
 */
export default function CatalogoFichaPlaga({ plaga, esAdmin = false, onEditar, onEliminar }) { ... }
```

---

### 3. Fail Fast
> **Premisa del PPTX:** Revelar y detener los fallos lo más pronto posible ante estados inválidos o argumentos faltantes.

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - La función parsearRecomendacion valida de inmediato si texto es nulo o si no cuenta con la estructura esperada de cabeceras de nivel 4 (####), retornando null tempranamente.
  - En app/catalogo/page.jsx se validan campos vacíos antes de ejecutar llamadas asíncronas a la base de datos.
* **Código a Modificar:**

```javascript
// ❌ ANTES
function parsearRecomendacion(texto) {
  if (!texto) return null
  const partes = texto.split('####')
  if (partes.length < 2) return null
  // ...
}

// ✅ DESPUÉS (Fail Fast con constantes claras)
const MINIMO_BLOQUES_RECOMENDACION = 2

function parsearRecomendacion(texto) {
  if (!texto || typeof texto !== 'string') {
    return null
  }

  const partes = texto.split('####')
  if (partes.length < MINIMO_BLOQUES_RECOMENDACION) {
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
  - En CatalogoFichaPlaga.jsx se utiliza mes.substring(0, 3) con los literales 0 y 3 para truncar el nombre del mes.
  - En app/catalogo/page.jsx se utiliza setTimeout(..., 1200) con 1200 milisegundos como número mágico.
  - En AnalisisRecomendacionTratamiento.jsx se evalúa partes.length < 2 con el literal 2.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Literales numéricos incrustados)
const abrev = mes.substring(0, 3)
setTimeout(() => { ... }, 1200)
if (partes.length < 2) return null

// ✅ DESPUÉS (Constantes descriptivas a nivel de módulo)
const LONGITUD_ABREVIATURA_MES = 3
const TIEMPO_ESPERA_NOTIFICACION_MS = 1200
const MINIMO_BLOQUES_RECOMENDACION = 2

// Uso claro en el código:
const abreviaturaMes = mes.substring(0, LONGITUD_ABREVIATURA_MES)
setTimeout(() => { ... }, TIEMPO_ESPERA_NOTIFICACION_MS)
```

---

### 5. Utiliza buenos nombres
> **Premisa del PPTX:** Nombres largos, autodescriptivos, sin prefijos húngaros (Cls*, obj*), métodos como verbos y variables como sustantivos sin abreviaciones flojas.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Se utilizan nombres con prefijos obsoletos: ClsAnalisisRecomendacionTratamiento, ClsCatalogoFichaPlaga, ClsCatalogoAlertaEstacional, ClsCatalogoPage.
  - En las funciones de mapeo y filtrado se usan variables de una sola letra o abreviadas como p, abrev, prev.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Prefijos y nombres abreviados)
function ClsCatalogoAlertaEstacional({ plagas = [], zonaUsuario = '' }) {
  const plagasRiesgo = plagas.filter(p => p.meses_riesgo && p.meses_riesgo.includes(mesActual))
  // ...
  {plagasRiesgo.map((p) => ( ... ))}
}

// ✅ DESPUÉS (Nombres limpios y expresivos)
export default function CatalogoAlertaEstacional({ plagas = [], zonaUsuario = '' }) {
  const plagasConRiesgoActivo = plagas.filter(
    (plaga) => plaga.meses_riesgo && plaga.meses_riesgo.includes(mesActual)
  )
  // ...
  {plagasConRiesgoActivo.map((plagaFitosanitaria) => ( ... ))}
}
```

---

### 6. No uses variables globales
> **Premisa del PPTX:** Evitar variables mutables globales. Encapsular estados y dependencias.

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - El estado se gestiona íntegramente mediante useState en los componentes de catálogo.
  - Las constantes de datos como MESES_DEL_ANIO y las listas estáticas son inmutables.
* **Código Propuesto:** Mantener el encapsulamiento limpio dentro del ciclo de vida de React.

---

### 7. Devuelve valores, no los imprimas
> **Premisa del PPTX:** Los métodos deben retornar datos o propagar excepciones; evitar console.error directo en componentes de presentación.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Se detectaron llamadas sueltas a console.error en app/catalogo/page.jsx (líneas 128, 202, 208, 246) y en la ruta de API.
* **Código a Modificar:**

```javascript
// ❌ ANTES (console.error directo en componentes cliente)
} catch (error) {
  console.error('Error al eliminar plaga:', error)
  setMensajeErrorEliminacion('Error de red al conectar con el servidor.')
}

// ✅ DESPUÉS (Manejador condicionado al entorno de depuración)
function registrarFalla(mensaje, error) {
  if (process.env.NODE_ENV === 'development') {
    console.error(`[OlivoScan - Catálogo] ${mensaje}:`, error)
  }
}

// En el componente:
} catch (error) {
  registrarFalla('Fallo al eliminar ficha de plaga', error)
  setMensajeErrorEliminacion('No fue posible completar la operación debido a un problema de red.')
}
```

---

### 8. Utiliza los espacios en blanco para mejor lectura
> **Premisa del PPTX:** Espaciado limpio e indentación uniforme que faciliten la lectura y el mantenimiento.

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - Formateo consistente de 2 espacios en los componentes del catálogo.
  - Separación lógica adecuada entre pestañas, tarjetas y paneles de alerta estacional.

---

## 🛠️ Código Completo Refactorizado

A continuación se presentan los códigos completos y refactorizados de los componentes involucrados en **RF-04**:

### 1. `components/analisis/AnalisisRecomendacionTratamiento.jsx`

```jsx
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

---

> ✋ **Esperando tu confirmación para proceder con la revisión del siguiente requerimiento: RF-05 (Historial de análisis con filtros y comparación).**
