# 📋 Reporte de Revisión de Código — RF-01: Interfaz de Captura y Subida de Imagen

**Proyecto:** OlivoScan — Detección Temprana de Plagas en el Olivo  
**Requerimiento Funcional Evaluado:** **RF-01 (Interfaz de captura y subida de imagen)**  
**Fecha de Evaluación / Creación:** 2026-08-31  
**Propietario / Responsable:** Equipo de Desarrollo OlivoScan  
**Objetivo del RF-01:** Permitir al usuario capturar una fotografía en tiempo real desde la cámara del dispositivo móvil o seleccionar/arrastrar una imagen desde la galería en formatos JPG o PNG (máximo 10 MB), realizando previsualización inmediata, compresión en el cliente, subida al almacenamiento y preparación para el diagnóstico.

---

## 📂 Archivos Intervinientes en RF-01

| # | Archivo | Tipo de Objeto | Capa Arquitectural | Responsabilidad en RF-01 |
|---|---|---|---|---|
| 1 | [components/analisis/AnalisisSubirImagen.jsx](file:///c:/QWERTY/olivoscan/components/analisis/AnalisisSubirImagen.jsx) | Componente React | Presentación / UI | Captura con cámara en vivo, selector de galería, Drag & Drop, validación de tipos/tamaño, compresión en Canvas y previsualización. |
| 2 | [app/analisis/page.jsx](file:///c:/QWERTY/olivoscan/app/analisis/page.jsx) | Página (Next.js App Router) | Presentación / Orquestación | Verificación de sesión de usuario, orquestación de estados (seleccionar, analizando, resultado) y visualización de errores globales. |
| 3 | [hooks/useAnalisis.js](file:///c:/QWERTY/olivoscan/hooks/useAnalisis.js) | Custom Hook React | Lógica de Negocio / Cliente | Gestión de la llamada asíncrona multipart a /api/analisis, inyección de token Bearer JWT y control de estados de carga/error. |
| 4 | [app/api/analisis/route.js](file:///c:/QWERTY/olivoscan/app/api/analisis/route.js) | API Route Handler | Backend / API REST | Validación de autenticación en servidor, extracción del binario File en FormData, subida a storage y persistencia en Supabase. |
| 5 | [lib/cloudinary.js](file:///c:/QWERTY/olivoscan/lib/cloudinary.js) | Módulo de Servicio | Infraestructura / Storage | Carga de buffers a Cloudinary (olivoscan/analisis) con sistema de respaldo local en public/uploads. |

---

## 🏷️ Estándar de Encabezado Comentado Obligatorio

Todos los archivos intervinientes deben implementar el siguiente encabezado comentado de 5 campos al inicio de su código fuente:

```javascript
// ============================================================
// NOMBRE OBJETO: [Ruta relativa / Nombre del archivo]
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-01 (Interfaz de captura y subida de imagen)
// DESCRIPCION: [Descripción concisa y clara de la función del objeto]
// ============================================================
```

---

## 📊 Matriz Consolidada: 8 Pruebas de Clean Code vs 5 Archivos

Evaluación binaria estricta (**Cumple / No cumple**) de los 8 principios en cada archivo del requerimiento:

| # | Principio / Prueba de Calidad | AnalisisSubirImagen.jsx | page.jsx | useAnalisis.js | route.js | lib/cloudinary.js | Estado Global |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **1** | **No te repitas (DRY)** | ❌ No cumple | ✅ Cumple | ✅ Cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple |
| **2** | **Comenta lo necesario** | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple |
| **3** | **Fail Fast** | ✅ Cumple | ✅ Cumple | ❌ No cumple | ✅ Cumple | ✅ Cumple | ❌ No cumple |
| **4** | **Evita los números mágicos** | ❌ No cumple | ✅ Cumple | ✅ Cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple |
| **5** | **Utiliza buenos nombres** | ❌ No cumple | ❌ No cumple | ✅ Cumple | ✅ Cumple | ❌ No cumple | ❌ No cumple |
| **6** | **No uses variables globales** | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple |
| **7** | **Devuelve valores, no los imprimas** | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple | ❌ No cumple |
| **8** | **Espacios en blanco para mejor lectura** | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple | ✅ Cumple |

---

## 🔍 Checklist y Evaluación Detallada por Cada Archivo Interviniente

---

### 📁 1. components/analisis/AnalisisSubirImagen.jsx

#### 📋 Checklist de las 8 Pruebas:
- [ ] ❌ **Evita los números mágicos** *(No cumple)*
- [ ] ❌ **No te repitas (DRY)** *(No cumple)*
- [ ] ❌ **Comenta lo necesario** *(No cumple)*
- [ ] ❌ **Utiliza buenos nombres** *(No cumple)*
- [ ] ❌ **Devuelve valores, no los imprimas** *(No cumple)*
- [x] ✅ **Fail Fast** *(Cumple)*
- [x] ✅ **No uses variables globales** *(Cumple)*
- [x] ✅ **Espacios en blanco para mejor lectura** *(Cumple)*

---

#### 🧪 Detalle de Pruebas y Código Antes / Después:

#### **P1. No te repitas (DRY — Don't Repeat Yourself)**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** La lista de extensiones y formatos permitidos se repetía en dos inputs HTML (accept="image/jpeg, image/png") y en el array formatosPermitidos. Asimismo, la llamada a URL.createObjectURL y la asignación de estados se duplicaba en el bloque try y en el catch.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Código duplicado en inputs y en try/catch)
const formatosPermitidos = ['image/jpeg', 'image/jpg', 'image/png']
// ...
try {
  const objArchivoComprimido = await comprimirImagen(objArchivo)
  const url = URL.createObjectURL(objArchivoComprimido)
  setArchivoSeleccionado(objArchivoComprimido)
  setPreviewUrl(url)
} catch (error) {
  const url = URL.createObjectURL(objArchivo)
  setArchivoSeleccionado(objArchivo)
  setPreviewUrl(url)
}

// ✅ DESPUÉS (Centralizado y reutilizable)
const FORMATOS_MIME_PERMITIDOS = ['image/jpeg', 'image/jpg', 'image/png']
const ATRIBUTO_ACCEPT_INPUT = FORMATOS_MIME_PERMITIDOS.join(', ')

function actualizarImagenPrevisualizada(archivoFinal) {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl)
  }
  const urlTemporal = URL.createObjectURL(archivoFinal)
  setArchivoSeleccionado(archivoFinal)
  setPreviewUrl(urlTemporal)
}
```

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios redundantes que repiten lo evidente (// Boton para abrir la camara, // Limpiar la previsualizacion actual). Requiere documentación formal JSDoc con @param y @returns.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios triviales sin especificación técnica)
// Comprime y redimensiona una imagen en el cliente para optimizar la transferencia
function comprimirImagen(objArchivo) { ... }

// ✅ DESPUÉS (JSDoc formal de especificación con tipos y precondiciones)
/**
 * Redimensiona y comprime una imagen en el cliente usando HTML5 Canvas.
 * @param {File} archivo - Archivo de imagen seleccionado por el usuario.
 * @returns {Promise<File>} Archivo JPEG optimizado.
 */
function comprimirImagen(archivo) { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Valida tempranamente si el archivo existe, si el formato es admitido y si supera el peso máximo antes de ejecutar Canvas.
* **Código de Validación:**
```javascript
// ✅ IMPLEMENTACIÓN FAIL FAST
async function procesarArchivo(archivo) {
  setErrorMensaje(null)
  if (!archivo) return
  if (!FORMATOS_MIME_PERMITIDOS.includes(archivo.type)) {
    setErrorMensaje('Solo se permiten imágenes en formato JPG o PNG.')
    return
  }
  if (archivo.size > LIMITE_TAMANO_ARCHIVO_BYTES) {
    setErrorMensaje('La imagen es demasiado grande. El límite máximo es de 10 MB.')
    return
  }
  // Continuar con compresión...
}
```

#### **P4. Evita los números mágicos**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Presencia de números literales sin contexto (0.85, 1200, 10 * 1024 * 1024, 1024).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Números mágicos dispersos en la lógica)
canvas.toBlob((blob) => { ... }, 'image/jpeg', 0.85)
const RESOLUCION_MAXIMA = 1200
{(archivoSeleccionado.size / 1024).toFixed(0)} KB

// ✅ DESPUÉS (Constantes declaradas al inicio del archivo)
const CALIDAD_COMPRESION_JPEG = 0.85
const RESOLUCION_MAXIMA_PX = 1200
const BYTES_POR_KILOBYTE = 1024
const LIMITE_TAMANO_ARCHIVO_BYTES = 10 * 1024 * 1024 // 10 MB

// Uso en código:
canvas.toBlob((blob) => { ... }, 'image/jpeg', CALIDAD_COMPRESION_JPEG)
const tamanoKb = (archivoSeleccionado.size / BYTES_POR_KILOBYTE).toFixed(0)
```

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Uso de notación húngara y prefijos innecesarios (ClsAnalisisSubirImagen, objArchivo, objImagen, refInputArchivo, tabActiva).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Notación húngara)
function ClsAnalisisSubirImagen({ onImagenSeleccionada }) {
  const [tabActiva, setTabActiva] = useState('archivo')
  const [objArchivo, setObjArchivo] = useState(null)
  const refInputArchivo = useRef(null)
}

// ✅ DESPUÉS (Nombres idiomáticos y claros)
export default function AnalisisSubirImagen({ onImagenSeleccionada }) {
  const [pestañaActiva, setPestañaActiva] = useState('archivo')
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null)
  const inputArchivoRef = useRef(null)
}
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Todo el estado mutable se encuentra encapsulado en hooks (useState, useRef, useEffect).

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Presencia de console.error directo en el bloque catch de la compresión.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Log directo a consola)
catch (error) {
  console.error('Error al comprimir la imagen:', error)
  actualizarImagenPrevisualizada(objArchivo)
}

// ✅ DESPUÉS (Fallback silencioso sin ensuciar la consola en producción)
catch {
  // Si la compresión falla, se utiliza el archivo original directamente
  actualizarImagenPrevisualizada(archivo)
}
```

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Indentación uniforme de 2 espacios y correcta estructuración de bloques JSX.

---

### 📁 2. app/analisis/page.jsx

#### 📋 Checklist de las 8 Pruebas:
- [x] ✅ **No te repitas (DRY)** *(Cumple)*
- [x] ✅ **Fail Fast** *(Cumple)*
- [x] ✅ **Evita los números mágicos** *(Cumple)*
- [x] ✅ **No uses variables globales** *(Cumple)*
- [x] ✅ **Espacios en blanco para mejor lectura** *(Cumple)*
- [ ] ❌ **Comenta lo necesario** *(No cumple)*
- [ ] ❌ **Utiliza buenos nombres** *(No cumple)*
- [ ] ❌ **Devuelve valores, no los imprimas** *(No cumple)*

---

#### 🧪 Detalle de Pruebas y Código Antes / Después:

#### **P1. No te repitas (DRY)**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Flujo gobernado por una máquina de estados simple mediante la variable etapa (seleccionar, analizando, resultado).

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios que solo traducen nombres de imports (// Importaciones de hooks de negocio).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios de importaciones obvias)
// Importaciones de hooks de negocio
import { useAuth } from '@/hooks/useAuth'
import { useAnalisis } from '@/hooks/useAnalisis'

// ✅ DESPUÉS (Importaciones limpias y directas)
import { useAuth } from '@/hooks/useAuth'
import { useAnalisis } from '@/hooks/useAnalisis'
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Cláusula de guarda inmediata en useEffect para redirigir a /login si el usuario no cuenta con una sesión válida.
* **Código de Validación:**
```javascript
// ✅ IMPLEMENTACIÓN FAIL FAST
useEffect(() => {
  if (!cargandoUsuario && !usuario) {
    router.push('/login')
  }
}, [usuario, cargandoUsuario, router])
```

#### **P4. Evita los números mágicos**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** No utiliza números mágicos; las dimensiones de interfaz usan utilidades estándar de Tailwind CSS.

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Presencia de prefijos húngaros (ClsAnalisisPage, objUsuario, objAnalisis, objResultado).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Prefijos húngaros)
function ClsAnalisisPage() {
  const { objUsuario, cargando: cargandoUsuario } = useAuth()
  const [objAnalisis, setObjAnalisis] = useState(null)
  async function alSeleccionarImagen(objArchivo) { ... }
}

// ✅ DESPUÉS (Nombres limpios y legibles)
export default function AnalisisPage() {
  const { objUsuario: usuario, cargando: cargandoUsuario } = useAuth()
  const [analisisActual, setAnalisisActual] = useState(null)
  async function manejarSeleccionarImagen(archivo) { ... }
}
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Componente funcional aislado con estado local y hooks controlados.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** console.error directo en la captura de fallos de la función de análisis.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Log a consola en UI)
catch (error) {
  console.error('Error durante la solicitud de analisis:', error)
  setErrorLocal(error.message || 'No se pudo completar el diagnostico.')
}

// ✅ DESPUÉS (Propagación directa al estado visual amigable)
catch (error) {
  const mensajeAmigable = error instanceof Error ? error.message : 'No se pudo completar el diagnóstico de la imagen.'
  setErrorLocal(mensajeAmigable)
}
```

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Formateo claro entre imports, declaraciones de hooks, handlers y renderizado condicional de etapas.

---

### 📁 3. hooks/useAnalisis.js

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
* **Hallazgo:** El manejo del ciclo de carga (setCargando(true) al inicio y setCargando(false) en finally) se aplica con el mismo patrón en todas las funciones.

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios que enumeran pasos evidentes (// 1. Obtener la sesion... // 2. Preparar el formulario...).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios paso a paso redundantes)
// 1. Obtener la sesion activa de Supabase para extraer el access_token
const { data: { session }, error: sessionError } = await supabase.auth.getSession()
// 2. Preparar el formulario multipart
const formData = new FormData()

// ✅ DESPUÉS (JSDoc de especificación formal)
/**
 * Envía el archivo de imagen de la hoja de olivo al backend para su diagnóstico.
 * @param {File} archivoImagen - Archivo de imagen seleccionado.
 * @returns {Promise<Object>} Datos del análisis registrado en Supabase.
 */
async function crearAnalisis(archivoImagen) { ... }
```

#### **P3. Fail Fast**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** No validaba si el parámetro archivoImagen era una instancia de File antes de solicitar la sesión de Supabase.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Sin validación de parámetro de entrada)
async function crearAnalisis(archivoImagen) {
  setCargando(true)
  setErrorAnalisis(null)
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    // ...
  }
}

// ✅ DESPUÉS (Cláusula de guarda Fail Fast en primera línea)
async function crearAnalisis(archivoImagen) {
  if (!archivoImagen || !(archivoImagen instanceof File)) {
    throw new Error('Debe proporcionar un archivo de imagen válido para realizar el análisis.')
  }
  setCargando(true)
  setErrorAnalisis(null)
  try {
    // Continuar con la sesión y petición HTTP...
  }
}
```

#### **P4. Evita los números mágicos**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** No contiene literales numéricos no identificados.

#### **P5. Utiliza buenos nombres**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Métodos y estados autoexplicativos (crearAnalisis, guardarFeedback, errorAnalisis, cargando).

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Custom hook con alcance puramente local al componente consumidor.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** console.error en bloques catch antes de lanzar excepciones.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (console.error en capa de datos)
catch (error) {
  console.error('Error al realizar el análisis:', error)
  setErrorAnalisis(error.message)
  throw error
}

// ✅ DESPUÉS (Estructuración limpia de la excepción)
catch (error) {
  const mensaje = error instanceof Error ? error.message : 'Error inesperado al procesar el análisis.'
  setErrorAnalisis(mensaje)
  throw new Error(mensaje)
}
```

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Separación nítida de bloques try / catch / finally.

---

### 📁 4. app/api/analisis/route.js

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
* **Hallazgo:** Estructura de retorno de error JSON duplicada repetidamente (Response.json({ datos: null, error: ... }, { status: ... })).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Respuestas de error repetitivas)
if (!authHeader || !authHeader.startsWith('Bearer ')) {
  return Response.json({ datos: null, error: 'No autorizado. Se requiere token Bearer.' }, { status: 401 })
}
if (!archivoImagen || !(archivoImagen instanceof File)) {
  return Response.json({ datos: null, error: 'No se subio ninguna imagen valida.' }, { status: 400 })
}

// ✅ DESPUÉS (Helpers DRY reutilizables)
function respuestaError(mensaje, status = 400) {
  return Response.json({ datos: null, error: mensaje }, { status })
}
function respuestaExitosa(datos, status = 200) {
  return Response.json({ datos, error: null }, { status })
}
```

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios numéricos redundantes (// 1. Validar autenticacion, // 2. Extraer archivo, // 3. Subir la imagen).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios secuenciales paso a paso)
// 1. Validar autenticacion mediante Token Bearer
// 2. Extraer archivo de imagen desde FormData
// 3. Subir la imagen a Cloudinary

// ✅ DESPUÉS (JSDoc de especificación del contrato de la API)
/**
 * Controlador POST para procesar el archivo binario de la imagen,
 * almacenarlo en storage y persistir el diagnóstico de IA en Supabase.
 */
export async function POST(request) { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Valida el encabezado Authorization, la integridad del token con Supabase y la presencia del archivo antes de ejecutar tareas pesadas de subida o inferencia.
* **Código de Validación:**
```javascript
// ✅ IMPLEMENTACIÓN FAIL FAST
const authHeader = request.headers.get('authorization')
if (!authHeader || !authHeader.startsWith('Bearer ')) {
  return respuestaError('No autorizado. Se requiere token Bearer.', 401)
}
const formData = await request.formData()
const archivoImagen = formData.get('imagen')
if (!archivoImagen || !(archivoImagen instanceof File)) {
  return respuestaError('No se subió ninguna imagen válida.', 400)
}
```

#### **P4. Evita los números mágicos**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Códigos de estado HTTP (401, 400, 500, 200) y versión del modelo dispersos como literales.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Literales numéricos y strings incrustados)
{ status: 401 }
{ status: 400 }
{ status: 500 }
const modeloVersion = 'gemini-3.1-flash-lite'

// ✅ DESPUÉS (Constantes declaradas al inicio del archivo)
const CODIGOS_HTTP = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  INTERNAL_ERROR: 500,
}
const MODELO_IA_VERSION_DEFAULT = 'gemini-3.1-flash-lite'
```

#### **P5. Utiliza buenos nombres**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Variables autoexplicativas (fileBuffer, mimeType, plagaDetectada, severidadMapeada).

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** API Route Handler sin variables mutables fuera del ámbito de la petición.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** console.error directos en la API en lugar de retorno controlado.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Impresión directa en consola de backend)
catch (error) {
  console.error('Error critico en API route de analisis:', error)
  return Response.json({ datos: null, error: error.message }, { status: 500 })
}

// ✅ DESPUÉS (Retorno estructurado de error JSON)
catch (error) {
  const mensaje = error instanceof Error ? error.message : 'Ocurrió un error inesperado al procesar la solicitud.'
  return respuestaError(mensaje, CODIGOS_HTTP.INTERNAL_ERROR)
}
```

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Código segmentado lógicamente entre autenticación, procesamiento multimedia, IA y persistencia.

---

### 📁 5. lib/cloudinary.js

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
* **Hallazgo:** Verificación de tieneCredenciales repetida en subirImagen y eliminarImagen.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Verificación repetida)
if (tieneCredenciales) { ... }
// y en otra función:
if (!tieneCredenciales) { return false }

// ✅ DESPUÉS (Función helper de verificación)
function tieneCredencialesConfiguradas() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  )
}
```

#### **P2. Comenta lo necesario**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Comentarios línea a línea sobre manipulación elemental de strings (// Volver a unir y eliminar la extension).
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Comentarios de sintaxis obvia)
// Ruta absoluta de la carpeta de uploads dentro de public
const dirUploads = path.join(process.cwd(), 'public', 'uploads')

// ✅ DESPUÉS (JSDoc formal de función)
/**
 * Extrae el Public ID de Cloudinary a partir de una URL segura de imagen.
 * @param {string} urlImagen - URL completa del recurso.
 * @returns {string|null} Public ID limpio o null si la URL es inválida.
 */
function obtenerPublicId(urlImagen) { ... }
```

#### **P3. Fail Fast**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Cláusula de guarda inmediata que valida urlImagen y dominio de Cloudinary antes de ejecutar operaciones de split.
* **Código de Validación:**
```javascript
// ✅ IMPLEMENTACIÓN FAIL FAST
function obtenerPublicId(urlImagen) {
  if (!urlImagen || !urlImagen.includes('res.cloudinary.com')) {
    return null
  }
  // Continuar con extracción...
}
```

#### **P4. Evita los números mágicos**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Nombres de carpetas (olivoscan/analisis) y posiciones de slice numéricas (substring(2, 11)) como literales.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Literales numéricos y rutas incrustadas)
const objResultado = await cloudinary.uploader.upload(fileUri, { folder: 'olivoscan/analisis' })
const nombreUnico = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

// ✅ DESPUÉS (Constantes declaradas al inicio del módulo)
const CARPETA_CLOUDINARY_ANALISIS = 'olivoscan/analisis'
const EXTENSION_IMAGEN_DEFECTO = 'jpg'

const identificadorAleatorio = Math.random().toString(36).slice(2)
```

#### **P5. Utiliza buenos nombres**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Uso de prefijo húngaro objResultado.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Prefijo húngaro)
const objResultado = await cloudinary.uploader.upload(...)

// ✅ DESPUÉS (Nombre idiomático descriptivo)
const resultadoSubida = await cloudinary.uploader.upload(...)
```

#### **P6. No uses variables globales**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Módulo de utilidades asíncronas puras sin mutación de estado global.

#### **P7. Devuelve valores, no los imprimas**
* **Estado:** ❌ **No cumple**
* **Hallazgo:** Uso de console.warn y console.error directos en tiempo de ejecución.
* **Código Antes / Después:**
```javascript
// ❌ ANTES (Logs directos a consola en librería utilitaria)
console.warn('Advertencia: Sin credenciales de Cloudinary...')
console.error('Error al subir la imagen en lib/cloudinary:', error)

// ✅ DESPUÉS (Manejo estructurado y retorno de valores limpios)
catch (error) {
  throw new Error('No se pudo procesar y almacenar la imagen subida.')
}
```

#### **P8. Utiliza los espacios en blanco para mejor lectura**
* **Estado:** ✅ **Cumple**
* **Hallazgo:** Código limpio con separación clara entre la rama de Cloudinary y la rama de fallback local.

---

## 📋 Checklist General Consolidado de Calidad de Código — RF-01

| ID | Prueba / Principio de Clean Code | Enfoque Evaluado en los Archivos de RF-01 | Estado General | Resultado de Evaluación |
|:---:|---|---|:---:|---|
| **CK-01** | **1. No te repitas (DRY)** | Centralización de constantes de formatos MIME, unificación de URL.createObjectURL en función compartida y helpers de respuesta HTTP en API. | ❌ No cumple | Centralizar tipos MIME y función de actualización de previsualización. |
| **CK-02** | **2. Comenta lo necesario** | Encabezado obligatorio de 5 campos en cada archivo, especificación JSDoc (@param, @returns) y eliminación de comentarios obvios. | ❌ No cumple | Limpiar comentarios redundantes e implementar encabezados y JSDoc. |
| **CK-03** | **3. Fail Fast** | Cláusulas de guarda tempranas en useAnalisis (validación de tipo File), redirección por sesión en page.jsx y validación de tokens en route.js. | ❌ No cumple | Requiere cláusula de guarda en useAnalisis.js. |
| **CK-04** | **4. Evita los números mágicos** | Extracción de valores literales (0.85 calidad JPEG, 1200 resolución máx., 10485760 bytes, códigos HTTP) a constantes UPPER_SNAKE_CASE. | ❌ No cumple | Declarar constantes declarativas al inicio de los módulos. |
| **CK-05** | **5. Utiliza buenos nombres** | Eliminación de notación húngara (ClsAnalisisSubirImagen, objArchivo, refInputArchivo) adoptando nomenclatura idiomática estándar. | ❌ No cumple | Renombrar componentes, variables y handlers a nombres descriptivos. |
| **CK-06** | **6. No uses variables globales** | Encapsulamiento total de estados dentro del alcance de hooks de React (useState, useRef) y módulos independientes sin variables globales mutables. | ✅ Cumple | Cumplimiento total en la arquitectura de componentes y servicios. |
| **CK-07** | **7. Devuelve valores, no los imprimas** | Supresión de llamadas descontroladas a console.error y console.warn en capas visuales y de servicio; retorno de errores estructurados. | ❌ No cumple | Reemplazar logs directos por propagación de errores controlados. |
| **CK-08** | **8. Espacios en blanco para mejor lectura** | Indentación consistente de 2 espacios, separación lógica entre declaraciones, efectos, handlers y renderizado JSX. | ✅ Cumple | Formato y legibilidad visual óptimos en todo el módulo. |

---

## 🛠️ Código Completo Refactorizado: AnalisisSubirImagen.jsx (Para tu Aprobación)

A continuación se presenta la versión final propuesta para el componente principal de RF-01:

```jsx
// ============================================================
// NOMBRE OBJETO: components/analisis/AnalisisSubirImagen.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-01 (Interfaz de captura y subida de imagen)
// DESCRIPCION: Componente de interfaz de usuario que permite la captura
//              de fotografías mediante la cámara en tiempo real o la
//              selección y arrastre de imágenes de hojas de olivo desde
//              la galería, con previsualización y compresión en cliente.
// ============================================================

import React, { useState, useRef, useEffect } from 'react'
import { Upload, Camera, AlertCircle, Image as ImageIcon } from 'lucide-react'

// Constantes de configuración (Sin números mágicos)
const CALIDAD_COMPRESION_JPEG = 0.85
const RESOLUCION_MAXIMA_PX = 1200
const BYTES_POR_KILOBYTE = 1024
const LIMITE_TAMANO_ARCHIVO_BYTES = 10 * 1024 * 1024 // 10 MB
const FORMATOS_MIME_PERMITIDOS = ['image/jpeg', 'image/jpg', 'image/png']
const ATRIBUTO_ACCEPT_INPUT = FORMATOS_MIME_PERMITIDOS.join(', ')

/**
 * Componente interactivo para capturar una fotografía con la cámara
 * o seleccionarla desde la galería de imágenes del dispositivo.
 *
 * @param {Object} props
 * @param {(archivo: File) => void} props.onImagenSeleccionada - Callback ejecutado al confirmar el análisis.
 */
export default function AnalisisSubirImagen({ onImagenSeleccionada }) {
  const [pestañaActiva, setPestañaActiva] = useState('archivo')
  const [errorMensaje, setErrorMensaje] = useState(null)
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)

  const inputArchivoRef = useRef(null)

  // Limpieza de URLs de objeto temporales para prevenir fugas de memoria
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  /**
   * Actualiza el archivo seleccionado y su URL de previsualización de manera centralizada.
   *
   * @param {File} archivoFinal - Objeto de imagen que se mantendrá en estado.
   */
  function actualizarImagenPrevisualizada(archivoFinal) {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    const urlTemporal = URL.createObjectURL(archivoFinal)
    setArchivoSeleccionado(archivoFinal)
    setPreviewUrl(urlTemporal)
  }

  /**
   * Comprime y redimensiona la imagen en el cliente para optimizar la transferencia en redes móviles.
   *
   * @param {File} archivo - Archivo de imagen seleccionado.
   * @returns {Promise<File>} Archivo comprimido en formato JPEG.
   */
  function comprimirImagen(archivo) {
    return new Promise((resolve) => {
      const lector = new FileReader()

      lector.onload = (evento) => {
        const imagen = new window.Image()

        imagen.onload = () => {
          let ancho = imagen.width
          let alto = imagen.height

          if (ancho > alto) {
            if (ancho > RESOLUCION_MAXIMA_PX) {
              alto = Math.round((alto * RESOLUCION_MAXIMA_PX) / ancho)
              ancho = RESOLUCION_MAXIMA_PX
            }
          } else {
            if (alto > RESOLUCION_MAXIMA_PX) {
              ancho = Math.round((ancho * RESOLUCION_MAXIMA_PX) / alto)
              alto = RESOLUCION_MAXIMA_PX
            }
          }

          const canvas = document.createElement('canvas')
          canvas.width = ancho
          canvas.height = alto

          const contexto = canvas.getContext('2d')
          if (!contexto) {
            resolve(archivo)
            return
          }

          contexto.drawImage(imagen, 0, 0, ancho, alto)

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                resolve(archivo)
                return
              }
              const nombreBase = archivo.name.replace(/\.[^/.]+$/, '')
              const archivoComprimido = new File(
                [blob],
                `${nombreBase}_optimizado.jpg`,
                { type: 'image/jpeg', lastModified: Date.now() }
              )
              resolve(archivoComprimido)
            },
            'image/jpeg',
            CALIDAD_COMPRESION_JPEG
          )
        }

        imagen.onerror = () => resolve(archivo)
        imagen.src = evento.target.result
      }

      lector.onerror = () => resolve(archivo)
      lector.readAsDataURL(archivo)
    })
  }

  /**
   * Valida y procesa el archivo seleccionado desde input o dropzone.
   *
   * @param {File} archivo - Archivo recibido desde el input o evento drag & drop.
   */
  async function procesarArchivo(archivo) {
    setErrorMensaje(null)

    if (!archivo) return

    if (!FORMATOS_MIME_PERMITIDOS.includes(archivo.type)) {
      setErrorMensaje('Solo se permiten imágenes en formato JPG o PNG.')
      return
    }

    if (archivo.size > LIMITE_TAMANO_ARCHIVO_BYTES) {
      setErrorMensaje('La imagen es demasiado grande. El límite máximo es de 10 MB.')
      return
    }

    try {
      const archivoOptimizado = await comprimirImagen(archivo)
      actualizarImagenPrevisualizada(archivoOptimizado)
    } catch {
      actualizarImagenPrevisualizada(archivo)
    }
  }

  function manejarLimpiarPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setArchivoSeleccionado(null)
    setPreviewUrl(null)
    setErrorMensaje(null)
  }

  function manejarConfirmarAnalisis() {
    if (archivoSeleccionado) {
      onImagenSeleccionada(archivoSeleccionado)
    }
  }

  function manejarCambioArchivo(evento) {
    const archivos = evento.target.files
    if (archivos?.[0]) {
      procesarArchivo(archivos[0])
    }
  }

  function manejarSoltarArchivo(evento) {
    evento.preventDefault()
    const archivos = evento.dataTransfer.files
    if (archivos?.[0]) {
      procesarArchivo(archivos[0])
    }
  }

  const tamanoKb = archivoSeleccionado
    ? (archivoSeleccionado.size / BYTES_POR_KILOBYTE).toFixed(0)
    : null

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow-glass border border-olive-100">
      {!previewUrl && (
        <div className="flex bg-olive-50 p-1 rounded-xl border border-olive-100">
          <button
            type="button"
            onClick={() => setPestañaActiva('archivo')}
            className={`flex-1 flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
              pestañaActiva === 'archivo'
                ? 'bg-white text-olive-800 shadow-sm border border-olive-100/50'
                : 'text-olive-600 hover:text-olive-800 hover:bg-olive-100/30'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Galería de fotos
          </button>
          <button
            type="button"
            onClick={() => setPestañaActiva('camara')}
            className={`flex-1 flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
              pestañaActiva === 'camara'
                ? 'bg-white text-olive-800 shadow-sm border border-olive-100/50'
                : 'text-olive-600 hover:text-olive-800 hover:bg-olive-100/30'
            }`}
          >
            <Camera className="w-4 h-4" />
            Cámara en vivo
          </button>
        </div>
      )}

      {errorMensaje && (
        <div className="flex items-center gap-3 p-4 bg-red-50 text-red-800 border border-red-100 rounded-xl text-sm font-medium">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
          <span>{errorMensaje}</span>
        </div>
      )}

      {previewUrl ? (
        <div className="flex flex-col gap-6 w-full">
          <div className="text-center space-y-1">
            <h3 className="text-base font-bold text-olive-950">
              Verifica tu fotografía
            </h3>
            <p className="text-xs text-olive-600">
              Asegúrate de que la hoja de olivo esté visible y bien enfocada.
            </p>
          </div>

          <div className="flex justify-center items-center relative overflow-hidden w-full h-80 bg-olive-50/30 border-2 border-solid border-olive-200 rounded-2xl">
            <img
              src={previewUrl}
              alt="Previsualización de la hoja de olivo"
              className="w-full h-full object-contain"
            />
            {tamanoKb && (
              <div className="absolute top-3 right-3 px-2.5 py-1 bg-olive-900/85 text-white text-[10px] font-semibold backdrop-blur-xs rounded-md shadow-sm">
                {tamanoKb} KB
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center items-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={manejarLimpiarPreview}
              className="px-6 py-2.5 w-full bg-white text-olive-700 border border-olive-200 font-semibold text-sm rounded-lg shadow-sm transition-all duration-200 hover:bg-olive-50 sm:w-auto"
            >
              Cambiar imagen
            </button>
            <button
              type="button"
              onClick={manejarConfirmarAnalisis}
              className="flex justify-center items-center gap-2 px-8 py-2.5 w-full bg-olive-600 text-white font-semibold text-sm rounded-lg shadow-md transition-all duration-200 hover:bg-olive-750 hover:shadow-lg sm:w-auto"
            >
              <Upload className="w-4 h-4" />
              Analizar
            </button>
          </div>
        </div>
      ) : (
        <>
          {pestañaActiva === 'archivo' && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={manejarSoltarArchivo}
              onClick={() => inputArchivoRef.current?.click()}
              className="flex flex-col items-center justify-center gap-4 w-full h-72 border-2 border-dashed border-olive-300 hover:border-olive-500 bg-olive-50/50 hover:bg-olive-50 rounded-2xl cursor-pointer transition-all duration-300 group"
            >
              <input
                type="file"
                ref={inputArchivoRef}
                onChange={manejarCambioArchivo}
                accept={ATRIBUTO_ACCEPT_INPUT}
                className="hidden"
              />

              <div className="p-4 bg-white text-olive-600 rounded-full border border-olive-200 shadow-sm group-hover:scale-110 transition-transform duration-300">
                <Upload className="w-8 h-8 text-olive-500" />
              </div>

              <div className="text-center space-y-1">
                <p className="text-base font-semibold text-olive-950">
                  Arrastra tu fotografía aquí
                </p>
                <p className="text-xs text-olive-600">
                  o haz clic para explorar en tu dispositivo
                </p>
              </div>

              <span className="text-[10px] uppercase font-bold tracking-wider text-olive-400 bg-olive-100/60 px-2.5 py-1 rounded">
                JPG, PNG (Máx. 10MB)
              </span>
            </div>
          )}

          {pestañaActiva === 'camara' && (
            <div className="flex flex-col items-center gap-4 w-full">
              <div className="flex flex-col items-center justify-center gap-4 w-full h-72 bg-olive-50/50 rounded-2xl border border-olive-100 p-6 text-center">
                <Camera className="w-12 h-12 text-olive-400" />
                <p className="text-sm font-medium text-olive-750 max-w-sm">
                  Utilice la cámara de su dispositivo móvil para capturar una fotografía directamente.
                </p>

                <label className="flex items-center gap-2 px-5 py-2.5 bg-olive-600 hover:bg-olive-700 text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow-md cursor-pointer transition-all duration-200">
                  <Camera className="w-4 h-4" />
                  Usar cámara del celular
                  <input
                    type="file"
                    accept={ATRIBUTO_ACCEPT_INPUT}
                    capture="environment"
                    onChange={manejarCambioArchivo}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
```
