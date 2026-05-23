# Diseño de Arquitectura — Arquitectura de la Aplicación

Este documento detalla en **lenguaje técnico** la arquitectura lógica interna (diseño de capas de software) de la aplicación **OlivoScan**, ilustrando cómo interactúan los flujos de datos e importación dentro del entorno de ejecución de Next.js.

---

## 1. Definición de la Capas de Software (Lenguaje Técnico)

La estructura lógica de **OlivoScan** sigue un patrón de **arquitectura de capas desacopladas**:

1. **Capa de Enrutamiento y Páginas (`app/`)**: Define la estructura del sitio y encapsula los layouts del App Router de Next.js. Se encarga del enrutamiento de la aplicación y la inyección de metadatos SEO.
2. **Capa de Presentación (Componentes React - `components/`)**: Elementos visuales declarativos y sin estado pesado. Se dividen en elementos primitivos y reutilizables (`ui/`) y componentes funcionales específicos de cada módulo de negocio.
3. **Capa de Lógica de Presentación y Estado (React Hooks - `hooks/`)**: Centraliza las llamadas a APIs del servidor y mantiene el estado global/local de forma reactiva (p. ej., estado de sesión, datos del diagnóstico actual, estados de carga y manejo de errores).
4. **Capa de Controladores API (`app/api/`)**: Actúa como el *Backend-for-Frontend (BFF)*. Recibe peticiones HTTP, valida cargas útiles (payloads) y coordina los servicios de integración.
5. **Capa de Integración de Servicios (`lib/`)**: Encapsula las configuraciones y lógica para el consumo de APIs externas de terceros y base de datos, actuando como adaptadores en una arquitectura hexagonal limpia.

---

## 2. Diagrama de Arquitectura de la Aplicación (PlantUML)

A continuación, se define el diagrama de capas de software de la aplicación:

```plantuml
@startuml "Arquitectura de Capas de la Aplicación"
skinparam TitleFontSize 16
skinparam roundcorner 5
skinparam stereotypeCBackgroundColor #E8F5E9

' Definición de estilos de capas
skinparam package {
    BackgroundColor<<Capa>> #FFFFFF
    BorderColor<<Capa>> #263238
}

title Arquitectura Lógica de Capas (Software)

package "Capa 1: Enrutamiento e Inyección (Next.js App Router)" <<Capa>> #ECEFF1 {
    [layout.jsx (Layout Global)] as Layout
    [page.jsx (Página de Inicio)] as PageHome
    [app/analisis/page.jsx (Vista de Análisis)] as PageAnalisis
    [app/historial/page.jsx (Vista de Historial)] as PageHistorial
}

package "Capa 2: Componentes UI de Presentación (React Components)" <<Capa>> #E8F5E9 {
    [ClsNavbar] as Navbar
    [ClsAnalisisSubirImagen] as SubirImagen
    [ClsAnalisisResultado] as Resultado
    [ClsNavbar] -[hidden]down-> SubirImagen
    [ClsAnalisisResultado] -[hidden]right-> SubirImagen
}

package "Capa 3: Lógica de Presentación y Estado (Custom Hooks)" <<Capa>> #E0F2F1 {
    [useAuth.js (Estado de sesión/perfil)] as HookAuth
    [useAnalisis.js (Estado de diagnóstico)] as HookAnalisis
}

package "Capa 4: Controladores de Negocio Backend (Next.js API Routes)" <<Capa>> #FFF9C4 {
    [api/analisis/route.js (API de Análisis)] as ApiAnalisis
    [api/historial/route.js (API de Historial)] as ApiHistorial
    [api/notificaciones/route.js (API de Alertas)] as ApiNotif
}

package "Capa 5: Adaptadores de Infraestructura (Lib/ Services)" <<Capa>> #E1BEE7 {
    [supabase.js (Cliente DB/Auth)] as LibSupabase
    [cloudinary.js (Subida multimedia)] as LibCloudinary
    [huggingface.js (Conexión YOLOv8)] as LibHF
    [ia-generativa.js (Claude/OpenAI)] as LibIAGen
}

' --- RELACIONES DE CONSUMO / INVOCACIÓN ---

' Capa 1 -> Capa 2
Layout -down-> Navbar : "informa UI"
PageAnalisis -down-> SubirImagen : "compone"
PageAnalisis -down-> Resultado : "compone"

' Capa 2 -> Capa 3
Navbar -down-> HookAuth : "consulta sesión"
SubirImagen -down-> HookAnalisis : "solicita análisis"
Resultado -down-> HookAnalisis : "obtiene datos y feedback"

' Capa 3 -> Capa 4
HookAuth .down.> ApiAnalisis : "fetch HTTP REST"
HookAnalisis .down.> ApiAnalisis : "fetch HTTP REST"
PageHistorial .down.> ApiHistorial : "fetch HTTP REST"

' Capa 4 -> Capa 5
ApiAnalisis -down-> LibCloudinary : "usa para subir fotos"
ApiAnalisis -down-> LibHF : "usa para clasificar plagas"
ApiAnalisis -down-> LibIAGen : "usa para redactar tratamientos"
ApiAnalisis -down-> LibSupabase : "usa para persistir datos"
ApiHistorial -down-> LibSupabase : "lee análisis"
ApiNotif -down-> LibSupabase : "lee/actualiza alertas"

@enduml
```

---

## 3. Flujo de Datos Lógico (Data Flow)

Para ilustrar cómo fluye la información a través de las capas de la aplicación durante la ejecución del caso de uso principal (**Análisis de Imagen**):

1. **Entrada de Datos**: El usuario interactúa con `ClsAnalisisSubirImagen` (Capa 2), que captura y comprime localmente la imagen.
2. **Invocación de Estado**: `ClsAnalisisSubirImagen` invoca la función `analizarFoto()` expuesta por `useAnalisis.js` (Capa 3).
3. **Petición HTTP**: El hook cambia su estado interno `cargando = true` y realiza una petición POST (REST) al endpoint `/api/analisis` (Capa 4) enviando la imagen.
4. **Coordinación Backend**: El controlador `api/analisis/route.js` (Capa 4) recibe el buffer de imagen y llama de manera secuencial a:
   - `lib/cloudinary.js` para almacenar el archivo en la nube y obtener la URL pública.
   - `lib/huggingface.js` enviando la URL pública para obtener el diagnóstico del modelo de visión artificial.
   - `lib/ia-generativa.js` enviando la plaga detectada y severidad para recibir las recomendaciones de tratamiento.
   - `lib/supabase.js` para persistir el registro del análisis en la base de datos PostgreSQL.
5. **Retorno de Respuesta**: El controlador retorna la respuesta formateada en un JSON estructurado. El hook `useAnalisis.js` recibe los datos, actualiza su estado `datosAnalisis = objResultado` y cambia `cargando = false`.
6. **Actualización de Presentación**: Al cambiar el estado en el hook, React redibuja la vista y el componente `ClsAnalisisResultado` (Capa 2) muestra el diagnóstico, nivel de confianza, severidad y tratamientos al agricultor.
