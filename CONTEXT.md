# OlivoScan — Documento Maestro del Proyecto
> Sistema web de detección temprana de plagas en el cultivo del olivo mediante Inteligencia Artificial

---

## 1. Descripción General del Proyecto

OlivoScan es una plataforma web que permite a agricultores y técnicos agrónomos detectar plagas en el cultivo del olivo mediante el análisis de fotografías de hojas. El usuario sube una imagen, el sistema la procesa mediante un modelo de visión por computadora (CNN/YOLO) y devuelve un diagnóstico con el tipo de plaga, nivel de confianza, severidad y recomendaciones de tratamiento generadas por IA Generativa.

El aporte técnico central del proyecto es el entrenamiento del modelo de detección. La plataforma web es el contexto que le da aplicabilidad real a ese modelo.

---

## 2. Requerimientos Funcionales (11 RF)

### RF-001 — Interfaz de captura y subida de imagen
**Prioridad:** Alta
El usuario puede cargar una fotografía desde la galería del dispositivo o capturarla en tiempo real desde la cámara. Es el punto de entrada del flujo principal del sistema.
* **Restricciones de archivos**: Solo se aceptan formatos JPG y PNG con un tamaño máximo de 10 MB. Se mostrará una advertencia clara y no se permitirá la subida si no cumple con estas reglas.
* **Optimización para móviles**: Dado que el sistema se usará en navegadores móviles en el campo, el frontend realizará una compresión y redimensión automática de la imagen (resolución máxima de 1200px en su lado más largo, formato JPEG con calidad del 85%) antes de subirla al servidor. Esto reduce drásticamente el peso del archivo (de megabytes a menos de 400KB), ahorrando datos y acelerando la subida, sin perjudicar la precisión de la inferencia de la IA.
* **Confirmación previa**: Al arrastrar, subir o capturar la imagen, el sistema no la enviará automáticamente para análisis. En su lugar, esta se previsualizará en el mismo campo donde se arrastraba y se mostrará un botón que diga **Analizar** (como una última verificación antes de enviar esa imagen para que el usuario esté seguro) y una opción para **Cambiar imagen** por si desea seleccionar o capturar otra.

---

### RF-002 — Conexión con motor de IA (CNN/YOLO)
**Prioridad:** Alta
El sistema integra el modelo entrenado desplegado en Hugging Face Spaces para procesar las imágenes de forma asíncrona. Durante el desarrollo inicial se usa un mockup que simula la respuesta del modelo con el mismo formato JSON que devolverá el modelo real. Cuando el modelo esté entrenado, se reemplaza el mockup por la llamada real sin cambiar nada más del sistema.

**Formato del mockup (y del modelo real):**
```json
{
  "plaga": "Mosca del olivo",
  "confianza": 87.3,
  "severidad": "moderado",
  "descripcion": "Presencia de larvas en el fruto que afectan la pulpa y reducen la calidad del aceite.",
  "modelo_version": "mock-v1"
}
```

---

### RF-003 — Diagnóstico completo y feedback del usuario
**Prioridad:** Alta
El sistema muestra el tipo de plaga detectada, el porcentaje de confianza del modelo, una descripción textual y el nivel de severidad clasificado en leve, moderado y grave. El usuario puede validar si el resultado fue correcto o indicar la plaga real para retroalimentar el modelo, y agregar notas de campo (clima, estado general de la planta, etc.). Esta retroalimentación y notas de campo son completamente opcionales, permitiendo al usuario omitirlas o guardar únicamente notas sin calificar el diagnóstico de la IA.

---

### RF-004 — Recomendación de tratamiento y catálogo fitosanitario
**Prioridad:** Alta
Según la plaga identificada y el nivel de severidad, el sistema genera sugerencias de tratamiento mediante IA Generativa con opciones químicas y orgánicas. Complementariamente ofrece un catálogo educativo con fichas técnicas de las plagas más comunes del olivo, incluyendo síntomas, condiciones de aparición y tratamientos recomendados.

---

### RF-005 — Historial de análisis con filtros y comparación
**Prioridad:** Media
El sistema almacena todos los diagnósticos realizados y los presenta en una lista con miniatura, fecha, plaga y severidad. El usuario puede filtrar por fecha, tipo de plaga o severidad, buscar por nombre de plaga, y comparar visualmente dos análisis de la misma planta en fechas distintas para evaluar la evolución de la infección.

---

### RF-006 — Exportación y compartir resultados
**Prioridad:** Media
El usuario puede generar y descargar un reporte en PDF con la imagen, el diagnóstico, el nivel de confianza, la severidad y las recomendaciones. El sistema también genera un enlace único para compartir el diagnóstico con un agrónomo externo sin que este necesite tener cuenta.

---

### RF-007 — Alertas estacionales de plagas
**Prioridad:** Media
El sistema notifica al usuario de forma preventiva sobre las plagas más probables según la época del año y la zona geográfica registrada, antes de que aparezcan los primeros síntomas visibles en el cultivo.

---

### RF-008 — Panel de control (Dashboard)
**Prioridad:** Media
La pantalla principal muestra tarjetas con el total de análisis realizados, las plagas más frecuentes y el número de plantaciones en riesgo o infectadas. Incluye un gráfico de frecuencia de plagas por mes para identificar patrones estacionales.

---

### RF-009 — Registro y autenticación de usuarios
**Prioridad:** Alta
El sistema permite crear una cuenta e iniciar sesión de forma segura mediante Supabase Auth para personalizar la experiencia y proteger los datos del agricultor.

---

### RF-010 — Gestión de perfil de usuario
**Prioridad:** Baja
El usuario puede actualizar su nombre, foto de perfil y contraseña. El sistema permite también recuperar el acceso mediante un correo electrónico de restablecimiento cuando el usuario olvida su contraseña.

---

### RF-011 — Notificaciones al usuario
**Prioridad:** Baja
El sistema notifica al usuario cuando un análisis finaliza o cuando se detecta una plaga con severidad grave en alguna de sus plantaciones, permitiendo una respuesta rápida ante situaciones críticas.

---

## 3. Planificación por Sprints (5 Sprints)

### Sprint 1 — Autenticación y Base del Sistema
**Objetivo:** Estructura del proyecto lista y usuarios funcionando.
- RF-009 — Registro y autenticación
- RF-010 — Gestión de perfil y contraseña

### Sprint 2 — Captura, Mockup del Modelo y Diagnóstico
**Objetivo:** Flujo principal funcionando de principio a fin con mockup.
- RF-001 — Captura y subida de imagen
- RF-002 — Conexión con motor de IA (MOCKUP)
- RF-003 — Diagnóstico completo + feedback + notas

### Sprint 3 — Recomendaciones, Catálogo y Alertas
**Objetivo:** Capa de valor informativo y preventivo para el agricultor.
- RF-004 — Recomendación de tratamiento + catálogo
- RF-007 — Alertas estacionales

### Sprint 4 — Historial, Dashboard y Exportación
**Objetivo:** Visibilidad completa del historial y estado del cultivo.
- RF-005 — Historial + filtros + comparación
- RF-008 — Dashboard
- RF-006 — Exportación y compartir

### Sprint 5 — Notificaciones, Modelo Real y Cierre
**Objetivo:** Sistema completo con modelo real integrado.
- RF-011 — Notificaciones
- RF-002 — Reemplazar mockup por modelo YOLO real en Hugging Face
- Pruebas de integración end-to-end
- Corrección de bugs
- Ajustes de diseño y UX
- Documentación técnica

---

## 4. Stack Tecnológico

| Capa | Tecnología | Dónde corre | Costo |
|---|---|---|---|
| Frontend | Next.js + Tailwind CSS | Vercel | Gratis |
| Backend | Next.js API Routes | Vercel | Gratis |
| Base de datos | Supabase (PostgreSQL) | Supabase | Gratis |
| Autenticación | Supabase Auth | Supabase | Gratis |
| Imágenes | Cloudinary | Cloudinary | Gratis |
| Modelo IA | Python + FastAPI + YOLO | Hugging Face Spaces | Gratis |
| IA Generativa | API de Claude o OpenAI | Nube | Bajo costo |
| Correo | Resend | Resend | Gratis |
| Anti-sleep HF | UptimeRobot | UptimeRobot | Gratis |
| Despliegue | Vercel | Vercel | Gratis |

---

## 5. Arquitectura del Sistema

El sistema sigue una **arquitectura de tres capas**:

```
┌─────────────────────────────────┐
│         CAPA CLIENTE            │
│   Páginas y Componentes React   │
│   Lo que el usuario ve y toca   │
└────────────┬────────────────────┘
             │ fetch / axios
┌────────────▼────────────────────┐
│         CAPA SERVIDOR           │
│      Next.js API Routes         │
│   Lógica, validación, reglas    │
└────────────┬────────────────────┘
             │
┌────────────▼────────────────────┐
│       CAPA DE SERVICIOS         │
│  Supabase │ Cloudinary │ HF     │
│  BD+Auth  │ Imágenes   │ Modelo │
└─────────────────────────────────┘
```

- **Capa de presentación:** Componentes React que el usuario ve e interactúa.
- **Capa de lógica:** API Routes de Next.js que procesan peticiones, validan datos y coordinan servicios externos.
- **Capa de datos:** Supabase para base de datos y autenticación, Cloudinary para imágenes, Hugging Face para el modelo de IA.

---

## 6. Estructura de Carpetas del Proyecto

```
olivoscan/
├── app/
│   ├── page.jsx                          → Página de Inicio (pública)
│   ├── login/
│   │   └── page.jsx                      → Login y Registro
│   ├── analisis/
│   │   └── page.jsx                      → Nuevo Análisis
│   ├── historial/
│   │   └── page.jsx                      → Historial de Diagnósticos
│   ├── catalogo/
│   │   └── page.jsx                      → Catálogo de Plagas
│   ├── dashboard/
│   │   └── page.jsx                      → Panel de Control
│   ├── perfil/
│   │   └── page.jsx                      → Perfil de Usuario
│   └── api/
│       ├── analisis/
│       │   └── route.js                  → POST subir imagen y analizar
│       ├── historial/
│       │   └── route.js                  → GET historial del usuario
│       ├── dashboard/
│       │   └── route.js                  → GET estadísticas
│       ├── catalogo/
│       │   └── route.js                  → GET fichas de plagas
│       ├── notificaciones/
│       │   └── route.js                  → GET notificaciones
│       └── auth/
│           ├── login/
│           │   └── route.js
│           └── registro/
│               └── route.js
│
├── components/
│   ├── ui/
│   │   ├── Navbar.jsx
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   └── Badge.jsx
│   ├── analisis/
│   │   ├── SubirImagen.jsx
│   │   ├── ResultadoDiagnostico.jsx
│   │   ├── NivelConfianza.jsx
│   │   ├── NivelSeveridad.jsx
│   │   ├── ConfirmarDiagnostico.jsx
│   │   ├── NotasAnalisis.jsx
│   │   └── RecomendacionTratamiento.jsx
│   ├── historial/
│   │   ├── ListaAnalisis.jsx
│   │   ├── FiltrosHistorial.jsx
│   │   ├── ComparacionAnalisis.jsx
│   │   └── ExportarPDF.jsx
│   ├── catalogo/
│   │   ├── FichaPlaga.jsx
│   │   └── AlertaEstacional.jsx
│   ├── dashboard/
│   │   ├── TarjetasResumen.jsx
│   │   └── GraficoPlagas.jsx
│   └── perfil/
│       ├── FormularioPerfil.jsx
│       └── CambiarContrasena.jsx
│
├── lib/
│   ├── supabase.js                       → Configuración cliente Supabase
│   ├── cloudinary.js                     → Configuración Cloudinary
│   ├── huggingface.js                    → Llamada al modelo (mockup → real)
│   ├── ia-generativa.js                  → Llamada a Claude o OpenAI
│   └── pdf.js                            → Generación de PDF
│
├── hooks/
│   ├── useAuth.js                        → Hook de autenticación
│   ├── useAnalisis.js                    → Hook de análisis
│   └── useHistorial.js                   → Hook de historial
│
├── public/
│   └── imagenes/
│
├── .env.local                            → Variables de entorno
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## 7. Diagrama de Paquetes (Lenguaje Natural)

Cada paquete representa una sección navegable de la web y su carpeta correspondiente en el proyecto:

```
Página de Inicio
  - Conocer el sistema y sus beneficios
  - Registrarse / Iniciar Sesión

Sistema de Detección de Plagas del Olivo
  │
  ├── Análisis
  │     - Subir fotografía de hoja de olivo
  │     - Ver diagnóstico y nivel de confianza
  │     - Confirmar o corregir el resultado
  │     - Agregar notas de campo
  │     - Recibir recomendación de tratamiento
  │
  ├── Historial
  │     - Consultar análisis realizados
  │     - Filtrar por fecha, plaga o severidad
  │     - Comparar dos análisis de la misma planta
  │     - Exportar análisis en PDF
  │     - Compartir resultado con un agrónomo
  │
  ├── Catálogo
  │     - Consultar fichas técnicas de plagas
  │     - Ver alertas según la época del año
  │
  ├── Dashboard
  │     - Ver resumen general de análisis realizados
  │     - Ver gráfico de plagas detectadas por mes
  │
  └── Perfil
        - Editar nombre, foto y contraseña
        - Recuperar contraseña
        - Recibir notificaciones de plagas graves
```

---

## 8. Flujo Principal del Sistema

```
1. Usuario abre la web → ve Página de Inicio
2. Se registra o inicia sesión → Supabase Auth
3. Es redirigido al Dashboard
4. Va a Nuevo Análisis
5. Sube foto de hoja de olivo
6. Next.js API Route recibe la imagen
7. Sube la imagen a Cloudinary → obtiene URL
8. Llama al modelo en Hugging Face (o mockup en desarrollo)
9. Recibe: plaga + confianza + severidad
10. Llama a Claude/OpenAI con esos datos
11. Recibe recomendación de tratamiento
12. Guarda todo en Supabase
13. Devuelve resultado completo al frontend
14. Usuario ve diagnóstico, lo confirma y agrega notas
15. El análisis queda guardado en su Historial
```

---

## 9. Mockup del Modelo de IA

Durante los Sprints 1 al 4, la conexión con el motor de IA usará un mockup. El archivo `lib/huggingface.js` tendrá dos modos:

```javascript
// lib/huggingface.js

const USAR_MOCKUP = true // Cambiar a false cuando el modelo esté listo

export async function analizarImagen(imagenUrl) {
  
  if (USAR_MOCKUP) {
    // Simula un delay realista de procesamiento
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Respuesta simulada con el mismo formato que el modelo real
    return {
      plaga: "Mosca del olivo",
      confianza: 87.3,
      severidad: "moderado",
      descripcion: "Presencia de larvas en el fruto que afectan la pulpa y reducen la calidad del aceite. Se recomienda inspección detallada de los frutos afectados.",
      modelo_version: "mock-v1"
    }
  }

  // Llamada real al modelo en Hugging Face Spaces
  const response = await fetch(process.env.HUGGINGFACE_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imagen_url: imagenUrl })
  })

  return await response.json()
}
```

Para activar el modelo real en el Sprint 5, solo se cambia `USAR_MOCKUP = false` y se configura la variable de entorno `HUGGINGFACE_API_URL`. El resto del sistema no cambia nada.

---

## 10. Variables de Entorno Necesarias

```env
# .env.local

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Hugging Face (vacío durante mockup)
HUGGINGFACE_API_URL=

# IA Generativa
OPENAI_API_KEY=
# o
ANTHROPIC_API_KEY=

# Resend (correos)
RESEND_API_KEY=
```

---

## 11. Base de Datos — Tablas Principales en Supabase

### Tabla: usuarios
| Campo | Tipo | Descripción |
|---|---|---|
| id | uuid | Identificador único |
| nombre | text | Nombre del agricultor |
| email | text | Correo electrónico |
| foto_url | text | URL de foto de perfil en Cloudinary |
| zona_geografica | text | Región para alertas estacionales |
| creado_en | timestamp | Fecha de registro |

### Tabla: analisis
| Campo | Tipo | Descripción |
|---|---|---|
| id | uuid | Identificador único |
| usuario_id | uuid | Referencia al usuario |
| imagen_url | text | URL de la imagen en Cloudinary |
| plaga_detectada | text | Nombre de la plaga |
| confianza | decimal | Porcentaje de confianza del modelo |
| severidad | text | leve / moderado / grave |
| descripcion | text | Descripción de la plaga |
| recomendacion | text | Texto generado por IA Generativa |
| plaga_corregida | text | Corrección del usuario (si aplica) |
| notas | text | Notas de campo del usuario |
| modelo_version | text | Versión del modelo usado |
| creado_en | timestamp | Fecha del análisis |

### Tabla: plagas_catalogo
| Campo | Tipo | Descripción |
|---|---|---|
| id | uuid | Identificador único |
| nombre | text | Nombre de la plaga |
| descripcion | text | Descripción general |
| sintomas | text | Síntomas visuales |
| condiciones | text | Condiciones de aparición |
| tratamiento_quimico | text | Tratamiento químico |
| tratamiento_organico | text | Tratamiento orgánico |
| imagen_referencia_url | text | Imagen de referencia |
| meses_riesgo | text[] | Meses de mayor riesgo |

### Tabla: notificaciones
| Campo | Tipo | Descripción |
|---|---|---|
| id | uuid | Identificador único |
| usuario_id | uuid | Referencia al usuario |
| mensaje | text | Contenido de la notificación |
| tipo | text | alerta / analisis_completo |
| leida | boolean | Si fue leída |
| creado_en | timestamp | Fecha |

---

## 12. Comandos para Iniciar el Proyecto

```bash
# Crear el proyecto Next.js
npx create-next-app@latest olivoscan --typescript --tailwind --eslint --app

# Entrar al proyecto
cd olivoscan

# Instalar dependencias principales
npm install @supabase/supabase-js
npm install cloudinary
npm install recharts
npm install jspdf html2canvas
npm install resend
npm install @anthropic-ai/sdk
# o para OpenAI
npm install openai

# Iniciar en desarrollo
npm run dev
```

---

## 13. Notas Importantes para el Desarrollo

**Sobre el mockup:** El mockup no es una trampa ni un atajo. Es una práctica profesional estándar llamada "stub" o "mock service". Le permite al equipo construir y probar toda la plataforma sin depender del modelo. Cuando el modelo esté listo, la integración toma menos de una hora.

**Sobre Hugging Face Sleep Mode:** Configurar UptimeRobot para hacer una petición cada 30 minutos al endpoint del modelo. Esto evita que el Space entre en modo de suspensión, especialmente importante antes de presentaciones y demos.

**Sobre el modelo YOLO:** Entrenar preferentemente YOLOv8n (nano) o YOLOv8s (small) para que la inferencia en CPU de Hugging Face sea aceptable (1 a 6 segundos). Modelos más grandes tardarán demasiado en el plan gratuito.

**Sobre Supabase Auth:** Usar el cliente de Supabase directamente en los componentes para el manejo de sesión. No construir el sistema de autenticación desde cero, Supabase lo resuelve completamente.

**Sobre el PDF:** Usar jsPDF con html2canvas para capturar el componente de resultado y convertirlo a PDF directamente desde el navegador sin necesidad de un endpoint adicional.
