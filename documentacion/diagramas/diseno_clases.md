# Diseño de Software — Diagrama de Clases del Sistema

Este documento describe en **lenguaje técnico** la estructura de las clases conceptuales que componen **OlivoScan**. Debido a que el proyecto está desarrollado en JavaScript con React/Next.js, los componentes de interfaz, hooks personalizados, controladores de API y módulos de servicio se modelan como clases bajo estereotipos específicos (`<<Component>>`, `<<Hook>>`, `<<API Route>>`, `<<Service>>`).

---

## 1. Relación de Componentes y Clases (Lenguaje Técnico)

El diagrama de clases agrupa las entidades de software en cuatro capas lógicas:

1. **Capa de Interfaz de Usuario (`<<Component>>`)**: Componentes de React funcionales. Tienen estado interno (propiedades React) e invocan funciones de negocio.
2. **Capa de Gestión de Estado (`<<Hook>>`)**: Hooks de React que encapsulan el ciclo de vida y la sincronización con el servidor.
3. **Capa de Controladores API (`<<API Route>>`)**: Rutas API de Next.js que responden a peticiones HTTP asíncronas de manera segura en el servidor.
4. **Capa de Servicios de Infraestructura (`<<Service>>`)**: Conexiones nativas con Supabase, Cloudinary, Hugging Face y APIs de IA Generativa.

---

## 2. Diagrama de Clases Técnico (PlantUML)

A continuación se muestra el código PlantUML para representar este diagrama:

```plantuml
@startuml "Diagrama de Clases OlivoScan"
skinparam classAttributeIconSize 0
skinparam classFontStyle bold
skinparam roundcorner 10

' Estilos y Colores para los Estereotipos
skinparam class {
    BackgroundColor<<Component>> #E8F5E9
    BorderColor<<Component>> #2E7D32
    BackgroundColor<<Hook>> #E0F2F1
    BorderColor<<Hook>> #00695C
    BackgroundColor<<API Route>> #FFF9C4
    BorderColor<<API Route>> #FBC02D
    BackgroundColor<<Service>> #E1BEE7
    BorderColor<<Service>> #6A1B9A
}

' --- CAPA DE SERVICIOS (lib/) ---
class "lib/supabase" as LibSupabase <<Service>> {
    +supabaseUrl: String
    +supabaseAnonKey: String
    +supabaseServiceClient: Object
    +obtenerCliente(): Object
}

class "lib/cloudinary" as LibCloudinary <<Service>> {
    +CLOUDINARY_CLOUD_NAME: String
    +CLOUDINARY_API_KEY: String
    +subirImagen(imagenBuffer: File): String
}

class "lib/huggingface" as LibHF <<Service>> {
    +USAR_MOCKUP: Boolean
    +HUGGINGFACE_API_URL: String
    +analizarImagen(imagenUrl: String): Object
}

class "lib/ia-generativa" as LibIAGen <<Service>> {
    +OPENAI_API_KEY: String
    +ANTHROPIC_API_KEY: String
    +generarRecomendacion(plaga: String, severidad: String): String
}

class "lib/pdf" as LibPDF <<Service>> {
    +generarPDF(objAnalisis: Object): void
}

' --- CAPA DE ESTADO (hooks/) ---
class "hooks/useAuth" as HookAuth <<Hook>> {
    +objUsuario: Object
    +objPerfil: Object
    +cargando: Boolean
    +error: String
    +iniciarSesion(credenciales: Object): Promise
    +registrarUsuario(datos: Object): Promise
    +cerrarSesion(): Promise
    +actualizarPerfil(nuevosDatos: Object): Promise
}

class "hooks/useAnalisis" as HookAnalisis <<Hook>> {
    +datosAnalisis: Object
    +cargando: Boolean
    +error: String
    +analizarFoto(archivo: File): Promise
    +confirmarDiagnostico(idAnalisis: String, correccion: String): Promise
    +guardarNotas(idAnalisis: String, notas: String): Promise
}

' --- CAPA DE CONTROLADORES (app/api/) ---
class "api/auth/route" as RouteAuth <<API Route>> {
    +POST(request: Request): Response
}

class "api/analisis/route" as RouteAnalisis <<API Route>> {
    +POST(request: Request): Response
    +PUT(request: Request): Response
}

class "api/historial/route" as RouteHistorial <<API Route>> {
    +GET(request: Request): Response
}

class "api/dashboard/route" as RouteDashboard <<API Route>> {
    +GET(request: Request): Response
}

class "api/notificaciones/route" as RouteNotif <<API Route>> {
    +GET(request: Request): Response
    +PUT(request: Request): Response
}

' --- CAPA DE INTERFAZ DE USUARIO (components/) ---
class "ClsNavbar" as ClsNavbar <<Component>> {
    -menuMovilAbierto: Boolean
    -notificaciones: Array
    -dropdownNotifAbierto: Boolean
    +cargarNotificaciones(): void
    +marcarLeida(id: String): void
    +marcarTodasLeidas(): void
    +manejarCierreSesion(): void
}

class "ClsAnalisisSubirImagen" as ClsSubirImagen <<Component>> {
    -imagenPrevisualizacion: String
    -archivoSeleccionado: File
    +manejarCargaImagen(evento: Object): void
    +comprimirImagen(archivo: File): Promise
    +manejarEnvio(): void
}

class "ClsAnalisisResultado" as ClsResultado <<Component>> {
    -generandoPDF: Boolean
    -notasCampo: String
    -plagaCorregida: String
    +descargarReporte(): void
    +guardarFeedback(): void
}

class "ClsAnalisisNivelConfianza" as ClsConfianza <<Component>> {
    +confianza: Number
}

class "ClsAnalisisNivelSeveridad" as ClsSeveridad <<Component>> {
    +severidad: String
}

class "ClsAnalisisRecomendacionTratamiento" as ClsRecomendacion <<Component>> {
    +recomendacion: String
}

' --- RELACIONES Y DEPENDENCIAS ---

' Componentes consumen hooks para gestionar su estado
ClsNavbar --> HookAuth : "usa para sesión"
ClsSubirImagen --> HookAnalisis : "usa para subir/analizar"
ClsResultado --> HookAnalisis : "usa para guardar notas/feedback"

' Composición de sub-componentes en el resultado
ClsResultado *-- ClsConfianza : "renderiza"
ClsResultado *-- ClsSeveridad : "renderiza"
ClsResultado *-- ClsRecomendacion : "renderiza"

' El resultado de análisis utiliza la librería PDF para generar reportes
ClsResultado ..> LibPDF : "invoca"

' Los Hooks de negocio interactúan con la Base de Datos pública y llaman a la API del Servidor
HookAuth --> LibSupabase : "valida sesión en DB"
HookAuth ..> RouteAuth : "POST http"
HookAnalisis ..> RouteAnalisis : "POST/PUT http"

' Los controladores de API dependen de las librerías de servicio internas (Backend)
RouteAuth ..> LibSupabase
RouteHistorial ..> LibSupabase
RouteDashboard ..> LibSupabase
RouteNotif ..> LibSupabase

RouteAnalisis ..> LibSupabase : "inserta registros"
RouteAnalisis ..> LibCloudinary : "almacena imagen"
RouteAnalisis ..> LibHF : "solicita detección plaga"
RouteAnalisis ..> LibIAGen : "solicita tratamiento"

@enduml
```

---

## 3. Especificación Detallada de Métodos y Atributos

### Capa de Gestión de Estado (React Hooks)
* **`HookAuth`**: Expone los objetos reactivos `objUsuario` y `objPerfil`. Implementa `iniciarSesion` y `registrarUsuario`, encapsulando el flujo de token JWT provisto por Supabase Auth.
* **`HookAnalisis`**: Centraliza el ciclo de vida del análisis actual. Su método `analizarFoto` recibe el archivo precomprimido, realiza un POST asíncrono a `/api/analisis` para la inferencia, y actualiza el estado `datosAnalisis` con el diagnóstico final.

### Capa de Servicios (`lib/`)
* **`LibHF` (Hugging Face)**: Envía la URL de la imagen en Cloudinary al modelo YOLOv8. Si `USAR_MOCKUP` es verdadero, simula una demora de 2000ms mediante una promesa y retorna datos de mockup simulando la estructura del JSON del modelo de IA real.
* **`LibIAGen` (IA Generativa)**: Se comunica de manera segura con el endpoint de Claude o OpenAI para formatear un plan de tratamiento preventivo y reactivo detallado para el olivo basándose en la plaga y nivel de severidad.
* **`LibPDF`**: Toma el estado de `objAnalisis`, captura el componente gráfico mediante `html2canvas` y compila un reporte técnico en formato PDF usando la librería `jsPDF`.
