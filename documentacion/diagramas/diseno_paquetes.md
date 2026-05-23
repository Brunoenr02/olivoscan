# Diseño de Software — Diagrama de Paquetes de la Estructura Implementada

Este documento detalla en **lenguaje técnico** ("cómo está construido" por dentro) el Diagrama de Paquetes físico del software, representando fielmente la estructura de carpetas implementada en **OlivoScan** y las dependencias de importación entre ellas.

---

## 1. Estructura de Paquetes e Importaciones (Lenguaje Técnico)

La arquitectura de la aplicación en Next.js (App Router) se descompone en cinco paquetes técnicos principales, cada uno con responsabilidades específicas:

1. **Paquete `app` (App Router y Controladores de Ruta)**: 
   - **Frontend Pages**: Maneja el enrutamiento y sirve como punto de entrada de cada vista.
   - **Backend API Routes (`app/api/`)**: Actúa como la capa de controladores backend, exponiendo endpoints HTTP (REST) que procesan las peticiones del frontend.
2. **Paquete `components` (Capa de Presentación React)**:
   - Contiene componentes especializados divididos por módulo (`analisis`, `catalogo`, `dashboard`, `perfil`, `historial`) y componentes generales (`ui`).
3. **Paquete `hooks` (Capa de Lógica de Presentación y Estado)**:
   - Contiene hooks personalizados (`useAuth`, `useAnalisis`) que encapsulan el estado reactivo, aíslan la lógica del UI y realizan peticiones a la API.
4. **Paquete `lib` (Capa de Integración y Servicios)**:
   - Contiene las librerías de infraestructura y configuración de SDKs externos (Supabase, Cloudinary, Hugging Face, IA Generativa). Aísla la lógica técnica del backend/frontend de Next.js de los proveedores de servicios en la nube.
5. **Paquete `public` (Capa de Recursos Estáticos)**:
   - Almacena las imágenes locales y archivos estáticos requeridos por el navegador.

---

## 2. Diagrama de Paquetes Técnico (PlantUML)

A continuación, se define el diagrama de paquetes que muestra las dependencias y el flujo de llamadas entre los directorios del proyecto.

```plantuml
@startuml "Diagrama de Paquetes Implementado"
skinparam packageStyle rect
skinparam handwritten false
skinparam roundcorner 5

' Colores técnicos
skinparam package {
    BackgroundColor<<Carpeta>> #FFFFFF
    BorderColor<<Carpeta>> #37474F
    ArrowColor #263238
}

package "olivoscan/ (Raíz del Proyecto)" as Raiz {

    ' Capa de Presentación (Frontend Pages)
    package "app/ (Páginas del Enrutador)" as AppFolder <<Carpeta>> #ECEFF1 {
        package "app/login" as AppLogin
        package "app/analisis" as AppAnalisis
        package "app/historial" as AppHistorial
        package "app/catalogo" as AppCatalogo
        package "app/dashboard" as AppDashboard
        package "app/perfil" as AppPerfil
        file "page.jsx (Home)" as PageHome
        file "layout.jsx (Global)" as LayoutGlobal
    }

    ' Capa de Controladores (Backend API)
    package "app/api/ (Endpoints REST)" as APIFolder <<Carpeta>> #FFF9C4 {
        package "api/auth" as APIAuth
        package "api/analisis" as APIAnalisis
        package "api/historial" as APIHistorial
        package "api/catalogo" as APICatalogo
        package "api/dashboard" as APIDashboard
        package "api/notificaciones" as APINotif
    }

    ' Capa de Componentes de Interfaz de Usuario
    package "components/ (Componentes React)" as ComponentsFolder <<Carpeta>> #E8F5E9 {
        package "components/ui" as CompUI
        package "components/analisis" as CompAnalisis
        package "components/historial" as CompHistorial
        package "components/catalogo" as CompCatalogo
        package "components/dashboard" as CompDashboard
        package "components/perfil" as CompPerfil
    }

    ' Capa de Estado Reactivo y Custom Hooks
    package "hooks/ (Hooks de Estado)" as HooksFolder <<Carpeta>> #E0F2F1 {
        file "useAuth.js" as HookAuth
        file "useAnalisis.js" as HookAnalisis
    }

    ' Capa de Integraciones y Clientes
    package "lib/ (Servicios de Infraestructura)" as LibFolder <<Carpeta>> #E1BEE7 {
        file "supabase.js" as LibSupabase
        file "cloudinary.js" as LibCloudinary
        file "huggingface.js" as LibHF
        file "ia-generativa.js" as LibIAGen
    }
}

' ---- REGELAS DE DEPENDENCIAS E IMPORTACIONES (Acoplamiento) ----

' Las páginas del enrutador importan componentes específicos y globales (UI)
AppFolder ..> ComponentsFolder : "<<use>>"
AppLogin ..> CompUI
AppAnalisis ..> CompAnalisis
AppHistorial ..> CompHistorial
AppCatalogo ..> CompCatalogo
AppDashboard ..> CompDashboard
AppPerfil ..> CompPerfil

' Las páginas del enrutador y componentes utilizan hooks de estado reactivo
AppFolder ..> HooksFolder : "<<use>>"
ComponentsFolder ..> HooksFolder : "<<use>>"

' Los Hooks llaman a las rutas API (vía fetch) y configuran clientes locales
HooksFolder ..> APIFolder : "<<calls HTTP>>"
HookAuth ..> LibSupabase : "<<import>>"

' Las API Routes importan librerías en lib/ para interactuar con bases de datos y servicios de terceros
APIFolder ..> LibFolder : "<<import>>"
APIAuth ..> LibSupabase
APIAnalisis ..> LibSupabase
APIAnalisis ..> LibCloudinary
APIAnalisis ..> LibHF
APIAnalisis ..> LibIAGen
APIHistorial ..> LibSupabase
APICatalogo ..> LibSupabase
APIDashboard ..> LibSupabase
APINotif ..> LibSupabase

@enduml
```

---

## 3. Matriz de Dependencias y Control de Acoplamiento

Para mantener una arquitectura limpia y extensible, se aplican las siguientes reglas técnicas de importación:

| Paquete Origen | Paquetes Destino Permitidos | Paquetes Destino Prohibidos | Propósito del Límite |
|---|---|---|---|
| `app/` (Pages) | `components/`, `hooks/` | `lib/` (servicios de servidor directo) | Mantiene las páginas de frontend libres de lógica de infraestructura del servidor. |
| `app/api/` (Routes)| `lib/` | `components/`, `hooks/` | Los endpoints de backend no deben acoplarse con la interfaz visual. |
| `components/` | `components/ui/`, `hooks/` | `lib/` (de lado del servidor como cloudinary, openai) | Evita fugas de llaves de API privadas al código bundle que corre en el navegador. |
| `hooks/` | `lib/supabase.js` (cliente público) | `lib/cloudinary.js`, `lib/ia-generativa.js` | El cliente de Supabase expone llaves públicas seguras (anon key). Cloudinary e IA Generativa usan credenciales privadas de backend. |
| `lib/` | Ninguno (sólo dependencias de npm externos) | `app/`, `components/`, `hooks/` | La capa de servicios debe ser completamente agnóstica a la presentación de la aplicación. |
