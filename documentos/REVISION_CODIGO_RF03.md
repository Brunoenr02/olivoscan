# 📋 Reporte de Revisión de Código — RF-03: Diagnóstico Completo y Feedback del Usuario

**Proyecto:** OlivoScan — Detección Temprana de Plagas en el Olivo  
**Requerimiento Funcional Evaluado:** **RF-03 (Diagnóstico completo y feedback del usuario)**  
**Archivos Involucrados:**
- [`components/analisis/AnalisisResultado.jsx`](file:///c:/QWERTY/olivoscan/components/analisis/AnalisisResultado.jsx)
- [`components/analisis/AnalisisNivelConfianza.jsx`](file:///c:/QWERTY/olivoscan/components/analisis/AnalisisNivelConfianza.jsx)
- [`components/analisis/AnalisisNivelSeveridad.jsx`](file:///c:/QWERTY/olivoscan/components/analisis/AnalisisNivelSeveridad.jsx)
- [`hooks/useAnalisis.js`](file:///c:/QWERTY/olivoscan/hooks/useAnalisis.js)
- [`app/analisis/page.jsx`](file:///c:/QWERTY/olivoscan/app/analisis/page.jsx)

---

## 📊 Matriz Resumen de Cumplimiento

| # | Principio / Criterio | Estado | Nivel de Cumplimiento | Resumen del Cambio |
|---|---|:---:|:---:|---|
| 1 | **No te repitas (DRY)** | ⚠️ Parcial | 70% | Unificar diccionarios de severidad y rangos de confianza para evitar condicionales redundantes. |
| 2 | **Comenta lo necesario** | ⚠️ Parcial | 75% | Depurar comentarios obvios e implementar especificaciones JSDoc formales con tipos. |
| 3 | **Fail Fast** | ⚠️ Parcial | 75% | Cláusula de guarda para integridad de datos de diagnóstico y validación estricta de plaga corregida. |
| 4 | **Evita los números mágicos** | ❌ No Cumple | 50% | Extraer constantes `UMBRAL_CONFIANZA_ALTA`, `UMBRAL_CONFIANZA_MEDIA`, `LONGITUD_ID_CORTO`. |
| 5 | **Utiliza buenos nombres** | ⚠️ Parcial | 70% | Eliminar notación húngara (`Cls*`, `objAnalisis`, `guardarFeedbackHook`) a nombres idiomáticos. |
| 6 | **No uses variables globales** | ✅ Cumple | 100% | Estado local encapsulado en hooks y constantes de opciones inmutables. |
| 7 | **Devuelve valores, no los imprimas** | ⚠️ Parcial | 70% | Reemplazar llamadas a `console.error` por captura estructurada y logging condicionado. |
| 8 | **Utiliza los espacios en blanco para mejor lectura** | ✅ Cumple | 95% | Formateo legible y modular con separación adecuada de secciones. |

---

## 🔍 Evaluación Detallada por Principio y Código de Mejora

---

### 1. No te repitas (DRY — Don't Repeat Yourself)
> **Premisa del PPTX:** Duplicar código es un riesgo de seguridad y mantenimiento. Si se corrige en un lugar y no en el otro, se propagan fallos.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - En `AnalisisNivelSeveridad.jsx`, la evaluación de `severidadNormalizada === 'grave'`, `'moderado'`, etc., se repite: una vez en el bloque `switch` (para clases de badge y texto) y otra en el renderizado del punto indicador de color (líneas 48-51).
  - En `AnalisisNivelConfianza.jsx`, las evaluaciones de los límites de confianza (`>= 85`, `>= 60`) se repiten dos veces: una para definir los colores de barra/texto y otra para seleccionar el texto descriptivo.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Evaluación duplicada en AnalisisNivelSeveridad.jsx)
switch (severidadNormalizada) {
  case 'grave':
    clasesEstilo = 'inline-flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-800 ...'
    etiquetaTexto = 'Grave'
    break
  // ...
}
// Y luego en el JSX:
<span className={`w-2 h-2 rounded-full ${
  severidadNormalizada === 'grave' ? 'bg-red-600' :
  severidadNormalizada === 'moderado' ? 'bg-earth-500' : 'bg-olive-600'
}`} />

// ✅ DESPUÉS (Configuración centralizada y DRY)
const CONFIGURACION_SEVERIDAD = {
  grave: {
    etiqueta: 'Grave',
    clasesBadge: 'bg-red-100 text-red-800 border-red-200 animate-pulse',
    clasePunto: 'bg-red-600',
  },
  moderado: {
    etiqueta: 'Moderado',
    clasesBadge: 'bg-gold-100 text-earth-600 border-gold-200',
    clasePunto: 'bg-earth-500',
  },
  leve: {
    etiqueta: 'Leve',
    clasesBadge: 'bg-olive-100 text-olive-800 border-olive-200',
    clasePunto: 'bg-olive-600',
  },
}

export default function AnalisisNivelSeveridad({ severidad = 'leve' }) {
  const clave = severidad.toLowerCase()
  const config = CONFIGURACION_SEVERIDAD[clave] || CONFIGURACION_SEVERIDAD.leve

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-olive-800">
        Nivel de Severidad:
      </span>
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 border rounded-full text-xs font-semibold ${config.clasesBadge}`}>
        <span className={`w-2 h-2 rounded-full ${config.clasePunto}`} />
        {config.etiqueta}
      </span>
    </div>
  )
}
```

---

### 2. Comenta lo necesario
> **Premisa del PPTX:** Comentarios juiciosos, especificaciones previas a métodos/clases y documentación de procedencia. Evitar comentarios redundantes sobre sintaxis elemental.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Comentarios triviales como `// null = sin elegir, true = si, false = no`, `// Circulo indicador de color correspondiente`, `// Manejar el envio de la retroalimentacion`.
  - Faltan bloques JSDoc formales con especificación de interfaces y tipos para `AnalisisResultado`, `AnalisisNivelConfianza` y `AnalisisNivelSeveridad`.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Comentarios de una sola línea obvios)
// Componente para pintar la barra de progreso de confianza del modelo
// Recibe el valor numerico de la confianza (entre 0 y 100)
function ClsAnalisisNivelConfianza({ confianza = 0 }) { ... }

// ✅ DESPUÉS (JSDoc formal descriptivo y limpio)
/**
 * Renderiza la barra de progreso visual y el indicador textual
 * del nivel de confianza porcentual obtenido por el modelo de IA.
 *
 * @param {Object} props
 * @param {number} [props.confianza=0] - Porcentaje numérico de confianza (0 a 100).
 * @returns {JSX.Element}
 */
export default function AnalisisNivelConfianza({ confianza = 0 }) {
  // Código autoexplicativo sin comentarios obvios en cada línea
}
```

---

### 3. Fail Fast
> **Premisa del PPTX:** Revelar fallos y detener la ejecución inmediatamente ante estados inválidos o argumentos faltantes.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - En `AnalisisResultado.jsx`, si `objAnalisis` llega `null` o sin `id`, la llamada `objAnalisis.id.substring(0, 8)` lanza un error en tiempo de ejecución no controlado.
  - Al enviar feedback (`alGuardarFeedback`), si el usuario marcó que el diagnóstico es incorrecto (`diagnosticoCorrecto === false`), no se validaba tempranamente que `plagaCorregida` tuviera un valor válido antes de invocar la persistencia.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Sin validación temprana de datos)
function ClsAnalisisResultado({ objAnalisis, onReiniciar, guardarFeedbackHook }) {
  // Si objAnalisis es null, falla al renderizar objAnalisis.id
  async function alGuardarFeedback(evento) {
    evento.preventDefault()
    // No valida si plagaCorregida está vacía cuando diagnosticoCorrecto es false
    const valorPlagaCorregida = diagnosticoCorrecto === false ? plagaCorregida : null
    await guardarFeedbackHook(objAnalisis.id, valorPlagaCorregida, notas)
  }
}

// ✅ DESPUÉS (Cláusulas de guarda tempranas - Fail Fast)
export default function AnalisisResultado({ analisis, onReiniciar, onGuardarFeedback }) {
  // Fail Fast en renderizado
  if (!analisis?.id) {
    return (
      <div className="p-4 bg-red-50 text-red-800 rounded-xl text-sm font-medium">
        Error: No se proporcionaron datos válidos del diagnóstico.
      </div>
    )
  }

  async function manejarGuardarFeedback(evento) {
    evento.preventDefault()

    // Fail Fast en validación de formulario
    if (diagnosticoCorrecto === false && !plagaCorregida.trim()) {
      setErrorEnvio('Por favor, selecciona la plaga real observada antes de guardar.')
      return
    }

    setGuardando(true)
    setErrorEnvio(null)
    // ...
  }
```

---

### 4. Evita los números mágicos
> **Premisa del PPTX:** Salvo 0, 1 o 2 en situaciones excepcionales, todos los números literales deben sustituirse por constantes `UPPER_SNAKE_CASE` con nombres claros.

* **¿Se cumple?:** ❌ **No Cumple**.
* **Hallazgos:**
  - `85` y `60` (umbrales de confianza) están dispersos en `AnalisisNivelConfianza.jsx`.
  - `0` y `8` en `objAnalisis.id.substring(0, 8)` en `AnalisisResultado.jsx`.
  - `100` en `Math.min(..., 100)`.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Números mágicos sin contexto)
if (confianzaAjustada < 60) { ... }
else if (confianzaAjustada < 85) { ... }
ID: {objAnalisis.id.substring(0, 8)}...

// ✅ DESPUÉS (Constantes declaradas a nivel de módulo)
const UMBRAL_CONFIANZA_ALTA = 85
const UMBRAL_CONFIANZA_MEDIA = 60
const LIMITE_SUPERIOR_CONFIANZA = 100
const LIMITE_INFERIOR_CONFIANZA = 0
const LONGITUD_ID_CORTO = 8

// Uso claro en el componente:
const idCorto = analisis.id.substring(0, LONGITUD_ID_CORTO)
const confianzaAjustada = Math.min(Math.max(confianza, LIMITE_INFERIOR_CONFIANZA), LIMITE_SUPERIOR_CONFIANZA)
```

---

### 5. Utiliza buenos nombres
> **Premisa del PPTX:** Nombres largos, autodescriptivos, sin prefijos húngaros (`obj*`, `Cls*`), métodos en `camelCase` como verbos y variables como sustantivos.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Nombres con prefijos obsoletos: `ClsAnalisisResultado`, `ClsAnalisisNivelConfianza`, `ClsAnalisisNivelSeveridad`, `objAnalisis`, `guardarFeedbackHook`.
* **Código a Modificar:**

```javascript
// ❌ ANTES
function ClsAnalisisResultado({ objAnalisis, onReiniciar, guardarFeedbackHook }) {
  async function alGuardarFeedback(evento) { ... }
}

// ✅ DESPUÉS
export default function AnalisisResultado({
  analisis,
  onReiniciar,
  onGuardarFeedback
}) {
  async function manejarGuardarFeedback(evento) { ... }
}
```

---

### 6. No uses variables globales
> **Premisa del PPTX:** Evitar variables mutables globales. Encapsular estados y dependencias.

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - Los estados (`diagnosticoCorrecto`, `plagaCorregida`, `notas`, `guardando`, `guardadoExitoso`, `errorEnvio`) se gestionan adecuadamente con `useState`.
  - La lista `OPCIONES_PLAGAS` es inmutable y exportable.
* **Código Propuesto:** Mantener la inmutabilidad y la gestión de estado encapsulada.

---

### 7. Devuelve valores, no los imprimas
> **Premisa del PPTX:** Los métodos deben retornar datos o propagar excepciones; evitar `console.error` directo en componentes de presentación.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - `AnalisisResultado.jsx` incluye `console.error('Error al guardar retroalimentacion en componente:', error)` en la línea 55.
  - `hooks/useAnalisis.js` contiene múltiples llamadas a `console.error` en las líneas 90 y 96.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Llamadas sueltas a console.error)
} catch (error) {
  console.error('Error al guardar feedback en useAnalisis:', error)
  setErrorAnalisis(error.message)
  throw error
}

// ✅ DESPUÉS (Logging condicionado a entorno de desarrollo y retorno/excepción limpia)
function registrarDepuracion(mensaje, error) {
  if (process.env.NODE_ENV === 'development') {
    console.error(`[OlivoScan - Debug] ${mensaje}:`, error)
  }
}

// En el componente:
} catch (error) {
  registrarDepuracion('Error al persistir retroalimentación', error)
  setErrorEnvio('No se pudo guardar la información. Por favor intente nuevamente.')
}
```

---

### 8. Utiliza los espacios en blanco para mejor lectura
> **Premisa del PPTX:** Espaciado limpio e indentación uniforme que faciliten la lectura y el mantenimiento.

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - Buen formateo en los tres componentes con 2 espacios de indentación y bloques JSX bien delimitados.

---

## 🛠️ Código Completo Refactorizado

A continuación se presentan los códigos completos y refactorizados de los componentes involucrados en **RF-03**:

### 1. `components/analisis/AnalisisResultado.jsx`

```jsx
import React, { useState } from 'react'
import { CheckCircle2, AlertCircle, Save, ArrowLeft, Info, HelpCircle } from 'lucide-react'
import AnalisisNivelConfianza from './AnalisisNivelConfianza'
import AnalisisNivelSeveridad from './AnalisisNivelSeveridad'
import AnalisisRecomendacionTratamiento from './AnalisisRecomendacionTratamiento'

// Constantes de configuración
const LONGITUD_ID_CORTO = 8

export const OPCIONES_PLAGAS = [
  'Mosca del olivo',
  'Prays del olivo (Polilla)',
  'Cochinilla tiznada (Saissetia oleae)',
  'Repilo del olivo (Spilocaea oleagina)',
  'Hoja Sana',
  'Otra plaga no identificada'
]

/**
 * Componente principal para visualizar el diagnóstico detallado de la hoja de olivo,
 * métricas de confianza, severidad, tratamientos y formulario de retroalimentación de campo.
 *
 * @param {Object} props
 * @param {Object} props.analisis - Objeto con los datos del análisis registrado.
 * @param {() => void} props.onReiniciar - Callback para regresar y analizar una nueva hoja.
 * @param {(id: string, plagaCorregida: string|null, notas: string) => Promise<any>} props.onGuardarFeedback - Función de persistencia.
 */
export default function AnalisisResultado({ analisis, onReiniciar, onGuardarFeedback }) {
  const [diagnosticoCorrecto, setDiagnosticoCorrecto] = useState(null)
  const [plagaCorregida, setPlagaCorregida] = useState('')
  const [notas, setNotas] = useState('')

  const [guardando, setGuardando] = useState(false)
  const [guardadoExitoso, setGuardadoExitoso] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState(null)

  // Fail Fast: Asegurar existencia de datos antes de renderizar
  if (!analisis?.id) {
    return (
      <div className="flex items-center gap-3 p-4 bg-red-50 text-red-800 border border-red-100 rounded-xl text-sm font-medium">
        <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
        <span>No se encontraron datos válidos del diagnóstico.</span>
      </div>
    )
  }

  const idCorto = analisis.id.substring(0, LONGITUD_ID_CORTO)

  async function manejarGuardarFeedback(evento) {
    evento.preventDefault()

    // Fail Fast: Validar selección de plaga si se marcó como incorrecto
    if (diagnosticoCorrecto === false && !plagaCorregida.trim()) {
      setErrorEnvio('Por favor, seleccione la plaga observada antes de guardar.')
      return
    }

    setGuardando(true)
    setErrorEnvio(null)
    setGuardadoExitoso(false)

    try {
      const valorPlagaCorregida = diagnosticoCorrecto === false ? plagaCorregida : null
      await onGuardarFeedback(analisis.id, valorPlagaCorregida, notas)
      setGuardadoExitoso(true)
    } catch {
      setErrorEnvio('No se pudo guardar la información. Por favor intente nuevamente.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto">
      {/* Cabecera del resultado */}
      <div className="flex items-center justify-between w-full">
        <button
          type="button"
          onClick={onReiniciar}
          className="inline-flex items-center gap-2 text-sm font-semibold text-olive-700 hover:text-olive-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Analizar otra imagen
        </button>
        <span className="text-xs text-olive-600 bg-olive-100/60 px-3 py-1 rounded-full font-medium">
          ID: {idCorto}...
        </span>
      </div>

      {/* Grid principal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {/* Lado Izquierdo: Fotografía analizada */}
        <div className="flex flex-col gap-4 w-full">
          <div className="relative aspect-square w-full bg-olive-50 rounded-2xl overflow-hidden border border-olive-200 shadow-sm">
            <img
              src={analisis.imagen_url}
              alt="Hoja de olivo analizada"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex gap-2 p-4 bg-olive-50 text-olive-700 border border-olive-100 rounded-xl text-xs leading-relaxed">
            <Info className="w-4 h-4 flex-shrink-0 text-olive-600" />
            <span>
              La imagen ha sido procesada exitosamente. Modelo utilizado: <strong>{analisis.modelo_version}</strong>.
            </span>
          </div>
        </div>

        {/* Lado Derecho: Métricas del diagnóstico */}
        <div className="flex flex-col gap-6 w-full bg-white p-6 rounded-2xl border border-olive-100 shadow-glass">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-olive-400">
              Resultado Detectado
            </span>
            <h3 className="text-2xl font-bold text-olive-950">
              {analisis.plaga_detectada}
            </h3>
          </div>

          <hr className="border-olive-100" />
          <AnalisisNivelConfianza confianza={Number(analisis.confianza)} />

          <hr className="border-olive-100" />
          <AnalisisNivelSeveridad severidad={analisis.severidad} />

          <hr className="border-olive-100" />
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-olive-800">
              Detalle y Síntomas del diagnóstico
            </h4>
            <p className="text-sm text-olive-750 leading-relaxed bg-olive-50/50 p-4 rounded-xl border border-olive-100/50">
              {analisis.descripcion || 'Sin síntomas observados o diagnóstico de hoja sana.'}
            </p>
          </div>
        </div>
      </div>

      {/* Recomendaciones de Tratamiento */}
      {analisis.recomendacion && (
        <AnalisisRecomendacionTratamiento recomendacionRaw={analisis.recomendacion} />
      )}

      {/* Sección de Retroalimentación y Notas */}
      <div className="w-full bg-white p-6 rounded-2xl border border-olive-100 shadow-glass">
        <div className="flex items-center gap-2 mb-6">
          <HelpCircle className="w-5 h-5 text-olive-600" />
          <h3 className="text-lg font-bold text-olive-950">
            Retroalimentación y Notas de Campo (Opcional)
          </h3>
        </div>

        {guardadoExitoso && (
          <div className="flex items-center gap-3 mb-6 p-4 bg-green-50 text-green-800 border border-green-100 rounded-xl text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-green-600" />
            <span>Se ha guardado tu retroalimentación y notas de campo correctamente.</span>
          </div>
        )}

        {errorEnvio && (
          <div className="flex items-center gap-3 mb-6 p-4 bg-red-50 text-red-800 border border-red-100 rounded-xl text-sm font-medium">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
            <span>{errorEnvio}</span>
          </div>
        )}

        <form onSubmit={manejarGuardarFeedback} className="space-y-6">
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-olive-900">
              ¿Consideras que el diagnóstico de la IA fue correcto? (Opcional)
            </label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => {
                  setDiagnosticoCorrecto(true)
                  setPlagaCorregida('')
                }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-all duration-200 cursor-pointer ${
                  diagnosticoCorrecto === true
                    ? 'bg-olive-500 text-white border-olive-600 shadow-sm'
                    : 'bg-white text-olive-750 border-olive-200 hover:bg-olive-50/50'
                }`}
              >
                Sí, es correcto
              </button>
              <button
                type="button"
                onClick={() => {
                  setDiagnosticoCorrecto(false)
                  if (!plagaCorregida) {
                    setPlagaCorregida(OPCIONES_PLAGAS[0])
                  }
                }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-all duration-200 cursor-pointer ${
                  diagnosticoCorrecto === false
                    ? 'bg-earth-500 text-white border-earth-600 shadow-sm'
                    : 'bg-white text-olive-750 border-olive-200 hover:bg-olive-50/50'
                }`}
              >
                No, es incorrecto
              </button>
            </div>
          </div>

          {diagnosticoCorrecto === false && (
            <div className="space-y-2">
              <label htmlFor="plagaCorregida" className="block text-xs font-bold uppercase tracking-wider text-olive-800">
                Selecciona la plaga real que identificas
              </label>
              <select
                id="plagaCorregida"
                value={plagaCorregida}
                onChange={(e) => setPlagaCorregida(e.target.value)}
                className="block w-full p-3 bg-white text-olive-900 text-sm rounded-lg border border-olive-200 shadow-sm focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none"
              >
                {OPCIONES_PLAGAS.map((plaga) => (
                  <option key={plaga} value={plaga}>
                    {plaga}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="notasCampo" className="block text-xs font-bold uppercase tracking-wider text-olive-800">
              Notas de campo del cultivo
            </label>
            <textarea
              id="notasCampo"
              rows={4}
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Escribe detalles adicionales relevantes (clima, estado general del olivo, observaciones de la finca)..."
              className="block w-full p-3 bg-white text-olive-900 text-sm rounded-lg border border-olive-200 shadow-sm focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none placeholder-olive-400"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-olive-500 hover:bg-olive-600 disabled:bg-olive-300 text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer disabled:cursor-not-allowed"
            >
              {guardando ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Guardar Diagnóstico y Notas
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Modal de Confirmación */}
      {guardadoExitoso && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all duration-300">
          <div className="flex flex-col items-center gap-5 w-full max-w-sm p-6 bg-white border border-olive-150 rounded-2xl shadow-xl">
            <div className="flex items-center justify-center w-14 h-14 bg-olive-50 text-olive-500 rounded-full border border-olive-100 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-olive-950">
                Guardado Exitoso
              </h3>
              <p className="text-sm text-olive-750 leading-relaxed">
                El diagnóstico y tus notas de campo han sido registrados correctamente en el historial.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setGuardadoExitoso(false)
                onReiniciar()
              }}
              className="w-full py-3 bg-olive-500 hover:bg-olive-600 active:bg-olive-750 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
            >
              Aceptar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
```

---

### 2. `components/analisis/AnalisisNivelConfianza.jsx`

```jsx
import React from 'react'

// Constantes de umbrales y límites
const UMBRAL_CONFIANZA_ALTA = 85
const UMBRAL_CONFIANZA_MEDIA = 60
const LIMITE_INFERIOR_CONFIANZA = 0
const LIMITE_SUPERIOR_CONFIANZA = 100

/**
 * Muestra visualmente la barra de porcentaje de certeza del modelo.
 *
 * @param {Object} props
 * @param {number} [props.confianza=0] - Nivel de certeza de 0 a 100.
 */
export default function AnalisisNivelConfianza({ confianza = 0 }) {
  const confianzaAjustada = Math.min(
    Math.max(confianza, LIMITE_INFERIOR_CONFIANZA),
    LIMITE_SUPERIOR_CONFIANZA
  )

  let colorBarra = 'bg-olive-500'
  let colorTexto = 'text-olive-700'
  let mensajeDescripcion = 'El modelo cuenta con una alta precisión en este análisis.'

  if (confianzaAjustada < UMBRAL_CONFIANZA_MEDIA) {
    colorBarra = 'bg-red-500'
    colorTexto = 'text-red-700'
    mensajeDescripcion = 'La confianza es baja. Puede requerir otra captura de mejor calidad.'
  } else if (confianzaAjustada < UMBRAL_CONFIANZA_ALTA) {
    colorBarra = 'bg-gold-500'
    colorTexto = 'text-gold-700'
    mensajeDescripcion = 'El resultado es probable, pero se recomienda verificación de campo.'
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex justify-between items-center w-full">
        <span className="text-xs font-semibold uppercase tracking-wider text-olive-800">
          Confianza del diagnóstico
        </span>
        <span className={`text-sm font-bold ${colorTexto}`}>
          {confianzaAjustada.toFixed(1)}%
        </span>
      </div>

      <div className="w-full h-3 bg-olive-100/50 rounded-full overflow-hidden border border-olive-200/50 shadow-inner">
        <div
          className={`h-full ${colorBarra} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${confianzaAjustada}%` }}
        />
      </div>

      <p className="text-xs text-olive-600">
        {mensajeDescripcion}
      </p>
    </div>
  )
}
```

---

### 3. `components/analisis/AnalisisNivelSeveridad.jsx`

```jsx
import React from 'react'

const CONFIGURACION_SEVERIDAD = {
  grave: {
    etiqueta: 'Grave',
    clasesBadge: 'bg-red-100 text-red-800 border-red-200 animate-pulse',
    clasePunto: 'bg-red-600',
  },
  moderado: {
    etiqueta: 'Moderado',
    clasesBadge: 'bg-gold-100 text-earth-600 border-gold-200',
    clasePunto: 'bg-earth-500',
  },
  leve: {
    etiqueta: 'Leve',
    clasesBadge: 'bg-olive-100 text-olive-800 border-olive-200',
    clasePunto: 'bg-olive-600',
  },
}

/**
 * Badge dinámico para representar el grado de severidad fitosanitaria detectada.
 *
 * @param {Object} props
 * @param {('leve'|'moderado'|'grave')} [props.severidad='leve'] - Nivel de severidad registrado.
 */
export default function AnalisisNivelSeveridad({ severidad = 'leve' }) {
  const clave = severidad?.toLowerCase() || 'leve'
  const config = CONFIGURACION_SEVERIDAD[clave] || CONFIGURACION_SEVERIDAD.leve

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-olive-800">
        Nivel de Severidad:
      </span>
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 border rounded-full text-xs font-semibold ${config.clasesBadge}`}>
        <span className={`w-2 h-2 rounded-full ${config.clasePunto}`} />
        {config.etiqueta}
      </span>
    </div>
  )
}
```

---

> ✋ **Esperando tu confirmación para proceder con la revisión del siguiente requerimiento: RF-04 (Recomendación de tratamiento y catálogo fitosanitario).**
