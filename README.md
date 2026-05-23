# 🫒 OlivoScan — Detección Temprana de Plagas en el Olivo

OlivoScan es una plataforma web premium diseñada para agricultores y técnicos agrónomos que facilita la detección temprana de plagas y enfermedades en el cultivo del olivo mediante el análisis visual de fotografías con Inteligencia Artificial. El sistema procesa imágenes foliares en tiempo real, emite diagnósticos automáticos clasificados por nivel de severidad y confianza, y proporciona recomendaciones de tratamientos personalizados generadas por IA Generativa. 🚀

---

## 🌟 Características Principales

* 📱 **Subida y Optimización Móvil**: Interfaz adaptada para smartphones de campo que realiza una compresión y redimensión automática de las capturas (calidad JPEG 85%, máximo 1200px) en el cliente antes de ser enviadas. Esto minimiza el consumo de datos móviles y acelera el procesamiento sin perjudicar la precisión del diagnóstico.
* 🔍 **Diagnóstico de Plagas por Visión Artificial**: Integración con un modelo de visión por computadora (CNN/YOLO) capaz de detectar afecciones comunes como *Bactrocera oleae* (Mosca del olivo), *Prays oleae* (Polilla), *Saissetia oleae* (Cochinilla tiznada) y *Spilocaea oleagina* (Repilo del olivo), además de identificar hojas sanas.
* 💡 **Tratamientos Personalizados**: Generación dinámica de recomendaciones preventivas y curativas (tanto en opciones orgánicas como tratamientos químicos de síntesis) adaptadas a la plaga y nivel de severidad detectado.
* 📂 **Historial Fitosanitario Completo**: Panel histórico de diagnósticos con herramientas de búsqueda textual, filtros por severidad, plagas y rangos de fecha.
* ⚖️ **Comparador de Hojas**: Interfaz evolutiva que permite seleccionar exactamente dos análisis de un mismo olivar y compararlos lado a lado para evaluar visualmente el desarrollo de la afección o la efectividad del tratamiento.
* 📄 **Exportación en PDF Vectorial**: Generación directa en el cliente de reportes técnicos oficiales con formato premium, incluyendo los datos del agricultor, miniatura del análisis y tratamiento detallado.
* 🔗 **Enlaces Compartidos para Agrónomos**: Generación de un enlace público único por diagnóstico para que especialistas o agrónomos externos consulten los detalles técnicos sin necesidad de registrarse o iniciar sesión.
* 📊 **Panel de Control (Dashboard)**: Centro de mando con tarjetas métricas consolidadas (Total de análisis, zonas en riesgo activo en los últimos 30 días, y conteo de casos graves) junto con un gráfico interactivo hecho a medida con SVG para ver la evolución mensual de hojas sanas vs plagas.
* 📚 **Catálogo Educativo**: Fichas técnicas completas de plagas, síntomas y alertas estacionales activas basadas en la zona geográfica del agricultor.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Propósito |
|---|---|---|
| 💻 **Frontend & Backend** | [Next.js](https://nextjs.org/) (App Router) | Arquitectura y Server Routes |
| 🎨 **Estilos** | [Tailwind CSS](https://tailwindcss.com/) | Diseño visual adaptativo y premium |
| 🔤 **Tipografía** | [Roboto](https://fonts.google.com/specimen/Roboto) | Legibilidad y estética |
| 🗄️ **Base de Datos & Auth** | [Supabase](https://supabase.com/) | PostgreSQL, Autenticación y RLS |
| ☁️ **Almacenamiento** | [Cloudinary](https://cloudinary.com/) | Guardado persistente de imágenes de hojas |
| 🤖 **Modelo de Visión** | [Hugging Face Spaces](https://huggingface.co/spaces) | Hospedaje e inferencia del modelo YOLO |
| 🧠 **IA Generativa** | [Anthropic Claude](https://www.anthropic.com/) / [OpenAI](https://openai.com/) | Redacción de sugerencias de tratamiento |
| 🖨️ **Generación PDF** | [jsPDF](https://github.com/parallax/jsPDF) | Renderizado y maquetado de reportes en el cliente |

---

## 📁 Estructura de Carpetas del Proyecto

El proyecto sigue una estructura limpia y modular bajo Next.js App Router:

```
olivoscan/
├── app/
│   ├── page.jsx                        # Página de bienvenida (Pública)
│   ├── login/
│   │   └── page.jsx                    # Login y Registro (Supabase Auth)
│   ├── analisis/
│   │   ├── page.jsx                    # Orquestador de captura y resultados
│   │   └── compartido/
│   │       └── [id]/
│   │           └── page.jsx            # Vista pública compartida para agrónomos
│   ├── historial/
│   │   └── page.jsx                    # Listado, filtros y comparador de análisis
│   ├── catalogo/
│   │   └── page.jsx                    # Catálogo educativo y alertas estacionales
│   ├── dashboard/
│   │   └── page.jsx                    # Panel principal del agricultor
│   ├── perfil/
│   │   └── page.jsx                    # Gestión de datos del perfil y contraseña
│   └── api/
│       ├── analisis/
│       │   ├── route.js                # POST: Carga imagen a Cloudinary e infiere plaga
│       │   └── compartido/
│       │       └── [id]/
│       │           └── route.js        # GET: Consulta segura por rol de servicio de Supabase
│       ├── catalogo/
│       │   └── route.js                # GET: Listado de fichas y auto-seeding
│       ├── dashboard/
│       │   └── route.js                # GET: Agregación de estadísticas para el panel
│       ├── historial/
│       │   └── route.js                # GET: Listado de análisis del usuario autenticado
│       └── notificaciones/
│           └── route.js                # GET/PUT: Alertas de severidad y notificaciones
├── components/
│   ├── analisis/                       # Componentes de subida, badges de severidad y confianza
│   ├── catalogo/                       # Fichas técnicas y paneles de alertas estacionales
│   ├── dashboard/                      # Tarjetas de resumen y gráficos SVG interactivos
│   ├── historial/                      # Grillas de listados, filtros avanzados y comparador
│   ├── perfil/                         # Formularios de edición de datos y cambio de clave
│   └── ui/
│       └── Navbar.jsx                  # Barra de navegación adaptable (Responsive)
├── hooks/
│   ├── useAuth.js                      # Context Provider para la sesión y perfiles en Supabase
│   ├── useAnalisis.js                  # Hook para llamadas a inferencia y feedback de usuario
│   └── useHistorial.js                 # Hook para listados y eliminación de diagnósticos
├── lib/
│   ├── supabase.js                     # Cliente Supabase
│   ├── cloudinary.js                   # Cliente Cloudinary
│   ├── huggingface.js                  # Conector de inferencia (modelo YOLO)
│   ├── ia-generativa.js                # Orquestador con APIs de IA para recomendaciones
│   └── pdf.js                          # Generación de reportes PDF con jsPDF
├── public/
│   └── images/                         # Imágenes estáticas y activos locales
├── supabase_schema.sql                 # Estructura e inicialización de la base de datos SQL
├── package.json
└── tailwind.config.js
```
