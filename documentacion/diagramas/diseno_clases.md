# Diseño de Software — Diagrama de Clases del Sistema

Este documento describe en **lenguaje técnico** la estructura de las clases conceptuales que componen **OlivoScan**. Debido a que el proyecto está desarrollado en JavaScript con React/Next.js (arquitectura orientada a componentes y programación funcional), los componentes de interfaz, hooks personalizados, controladores de API y módulos de servicio se modelan conceptualmente como clases bajo estereotipos específicos (`<<Component>>`, `<<Hook>>`, `<<API Route>>`, `<<Service>>`) para ilustrar el acoplamiento y dependencias lógicas.

---

## 1. Relación de Componentes y Clases (Lenguaje Técnico)

El diagrama de clases agrupa las entidades de software en cuatro capas lógicas principales:

1. **Capa de Interfaz de Usuario (`<<Component>>`)**: Componentes de React que controlan la interfaz visual. Tienen estado interno (propiedades y hooks reactivos) e invocan funciones de negocio de las capas inferiores.
2. **Capa de Gestión de Estado (`<<Hook>>`)**: Hooks de React encargados de centralizar la lógica de negocio en el cliente, la mutación de estados y la comunicación asíncrona mediante peticiones HTTP.
3. **Capa de Controladores API (`<<API Route>>`)**: Endpoints de Next.js (`app/api/`) que gestionan la lógica de servidor, procesan peticiones HTTP (GET, POST, PUT, DELETE) y se encargan del manejo seguro de credenciales.
4. **Capa de Servicios de Infraestructura (`<<Service>>`)**: Adaptadores y librerías auxiliares (`lib/`) que encapsulan la integración con Supabase, Cloudinary, Hugging Face (YOLOv8) y APIs de IA Generativa.

---

## 2. Diagrama de Clases Técnico (PlantUML)

A continuación, se define el diagrama de clases completo del sistema:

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

### Capa de Interfaz de Usuario (`components/`)
* **`ClsNavbar`**: Controla el estado del menú colapsable para dispositivos móviles y gestiona la visualización del dropdown de notificaciones que expone las alertas en tiempo real.
* **`ClsAnalisisSubirImagen`**: Implementa la captura y previsualización local. Ejecuta la compresión en el cliente mediante canvas para asegurar el límite de 10 MB antes de activar `HookAnalisis`.
* **`ClsComparacionAnalisis`**: Permite al agricultor seleccionar un análisis anterior y compararlo con un diagnóstico nuevo de hoja de olivo, calculando y visualizando de forma comparativa la evolución y progreso de la plaga.
* **`ClsFormularioPerfil` / `ClsCambiarContrasena`**: Controlan la actualización del estado del perfil del agricultor y la validación de contraseñas mediante llamadas seguras de autenticación.

### Capa de Gestión de Estado (Hooks)
* **`HookAuth`**: Mantiene los datos reactivos del usuario (`objUsuario`) y del perfil (`objPerfil`). Maneja flujos de inicio de sesión, registro y sincronización con Supabase Auth.
* **`HookAnalisis`**: Mantiene el estado operativo del análisis activo (`cargando`, `error`, `datosAnalisis`). Expone funciones para enviar una foto, registrar el feedback de corrección del usuario y agregar notas técnicas.
* **`HookHistorial`**: Encapsula el historial del agricultor. Almacena de manera reactiva la lista completa de análisis realizados, aplicando filtros cliente-servidor y la eliminación en cascada.

### Capa de Controladores API (`app/api/`)
* **`RouteAnalisis`**: Controlador BFF principal. Valida que el token JWT del agricultor sea correcto. Aísla las claves de infraestructura del cliente coordinando el almacenamiento, inferencia YOLOv8, generación de texto para tratamientos e inserción del diagnóstico en base de datos.
* **`RouteHistorial`**: Expone endpoints de consulta paginada de análisis con filtros avanzados por fecha, severidad y plaga, así como la eliminación segura de registros.
* **`RouteDashboard`**: Recopila y agrupa métricas estadísticas del olivar, calculando la frecuencia mensual de las plagas y la cantidad de hectáreas/plantas en riesgo.

### Capa de Servicios (`lib/`)
* **`LibHF` (Hugging Face)**: Módulo cliente que realiza la consulta HTTP POST al microservicio FastAPI con PyTorch. Maneja la activación y desactivación de la constante global `USAR_MOCKUP` para alternar entre el mock de desarrollo y el modelo YOLOv8 real.
* **`LibIAGen` (IA Generativa)**: Wrapper del SDK de Claude o OpenAI encargado de solicitar tratamientos fitosanitarios detallados e interpretaciones del diagnóstico en base a parámetros del cultivo y severidad.
* **`LibPDF`**: Recibe el estado estructurado del análisis e inicializa de manera dinámica la compilación y exportación de un reporte PDF estructurado con gráficos de severidad.
