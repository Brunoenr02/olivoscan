# Diseño de Software — Diagrama de Paquetes de la Estructura Implementada

Este documento detalla en **lenguaje técnico** la arquitectura modular física del software, representando la estructura de carpetas implementada en **OlivoScan** y las dependencias de importación entre ellas, estructuradas bajo un modelo de 5 capas.

---

## 1. Estructura de Paquetes y Capas de Software

La arquitectura de la aplicación en Next.js se descompone en cinco capas lógicas y físicas de software para garantizar el desacoplamiento de la interfaz con los servicios externos:

* **Capa 1: Enrutamiento e Inyección (`app/`)**: Define las páginas de frontend y enruta las vistas principales de la aplicación.
* **Capa 2: Componentes UI de Presentación (`components/`)**: Elementos visuales modulares y reutilizables en React clasificados por módulo de negocio.
* **Capa 3: Lógica de Presentación y Estado (`hooks/`)**: Hooks personalizados encargados del estado reactivo de la UI y del envío de peticiones REST al servidor.
* **Capa 4: Controladores de Negocio Backend (`app/api/`)**: API Routes que actúan como controladores backend, aislando los tokens y claves del cliente.
* **Capa 5: Adaptadores de Infraestructura (`lib/`)**: Adaptadores y clientes locales para consumir APIs y servicios de terceros.
* **Capa Transversal (Seguridad)**: Control de accesos de sesión y políticas RLS.
* **Infraestructura Externa**: Microservicios en la nube y base de datos relacional.

---

## 2. Diagrama de Paquetes Técnico (PlantUML)

A continuación se define el diagrama de paquetes técnico que representa la estructura implementada en el proyecto con sus 5 capas de software:

```plantuml
@startuml "Diagrama de Paquetes Técnico de 5 Capas - OlivoScan"
skinparam packageStyle rectangle
skinparam roundcorner 10
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 12

' ── PALETA DE COLORES ORDENADA POR CAPAS ─────────────────
skinparam package {
    BackgroundColor<<capa1>>     #E3F2FD  ' Capa 1: Celeste
    BorderColor<<capa1>>         #0D47A1
    FontColor<<capa1>>           #0D47A1

    BackgroundColor<<capa2>>     #F3E5F5  ' Capa 2: Morado
    BorderColor<<capa2>>         #4A148C
    FontColor<<capa2>>           #4A148C

    BackgroundColor<<capa3>>     #E0F2F1  ' Capa 3: Verde/Menta
    BorderColor<<capa3>>         #004D40
    FontColor<<capa3>>           #004D40

    BackgroundColor<<capa4>>     #FFF8E1  ' Capa 4: Amarillo/Crema
    BorderColor<<capa4>>         #F57F17
    FontColor<<capa4>>           #F57F17

    BackgroundColor<<capa5>>     #FBE9E7  ' Capa 5: Naranja/Salmón
    BorderColor<<capa5>>         #D84315
    FontColor<<capa5>>           #D84315

    BackgroundColor<<transversal>> #FCE4EC ' Transversal: Rosa
    BorderColor<<transversal>>   #880E4F
    FontColor<<transversal>>     #880E4F

    BackgroundColor<<externa>>   #ECEFF1  ' Externa: Gris
    BorderColor<<externa>>       #37474F
    FontColor<<externa>>         #37474F
}

skinparam arrow {
    Color #546E7A
    FontColor #37474F
    FontSize 10
}

' ── ESTRUCTURA DEL SISTEMA OLIVOSCAN ───────────────────────
rectangle "Arquitectura de 5 Capas — OlivoScan" #F9FBE7 {

    ' Capa 1: Enrutamiento y Presentación
    package "Capa 1: Enrutamiento e Inyección\n(app/) — Next.js App Router" as Capa1 <<capa1>> {
        package "app/login (Vista)" as AppLogin
        package "app/dashboard (Vista)" as AppDashboard
        package "app/analisis (Vista)" as AppAnalisis
        package "app/historial (Vista)" as AppHistorial
        package "app/catalogo (Vista)" as AppCatalogo
        package "app/perfil (Vista)" as AppPerfil
        package "app/comparar (Vista)" as AppComparar
        file "layout.jsx (Global)" as LayoutGlobal
        file "page.jsx (Inicio)" as PageHome
    }

    ' Capa 2: Componentes UI de Presentación
    package "Capa 2: Componentes UI de Presentación\n(components/) — React Components" as Capa2 <<capa2>> {
        package "components/ui (Navbar, Button, Card, Badge)" as CompUI
        package "components/analisis (SubirImagen, Resultado, Notas)" as CompAnalisis
        package "components/historial (Lista, Filtros)" as CompHistorial
        package "components/catalogo (Ficha, Alerta)" as CompCatalogo
        package "components/dashboard (Resumen, Gráfico)" as CompDashboard
        package "components/perfil (Formulario, Contraseña)" as CompPerfil
        package "components/comparar (Seleccion, Evolucion)" as CompComparar
    }

    ' Capa 3: Lógica de Presentación y Estado
    package "Capa 3: Lógica de Presentación y Estado\n(hooks/) — Custom Hooks" as Capa3 <<capa3>> {
        file "useAuth.js (Sesión y Perfil)" as HookAuth
        file "useAnalisis.js (Inferencia y Feedback)" as HookAnalisis
        file "useHistorial.js (Búsqueda y Filtros)" as HookHistorial
    }

    ' Capa 4: Controladores Backend
    package "Capa 4: Controladores de Negocio Backend\n(app/api/) — Next.js API Routes" as Capa4 <<capa4>> {
        package "api/auth (Login/Registro)" as APIAuth
        package "api/analisis (Inferencia y Cloudinary)" as APIAnalisis
        package "api/historial (Historial y Borrado)" as APIHistorial
        package "api/catalogo (Fichas)" as APICatalogo
        package "api/dashboard (Métricas)" as APIDashboard
        package "api/notificaciones (Alertas)" as APINotif
    }

    ' Capa 5: Adaptadores de Infraestructura
    package "Capa 5: Adaptadores de Infraestructura\n(lib/) — Services & Clients" as Capa5 <<capa5>> {
        file "supabase.js (Cliente DB/Auth)" as LibSupabase
        file "cloudinary.js (Gestión de Media)" as LibCloudinary
        file "huggingface.js (Conexión YOLOv8)" as LibHF
        file "ia-generativa.js (Claude / OpenAI)" as LibIAGen
        file "pdf.js (Generador jsPDF)" as LibPDF
    }
}

' Capa Transversal (Seguridad)
package "Capa Transversal: Seguridad\n(Auth Check & RLS)" as CapaTrans <<transversal>> {
    file "Session Guard & RLS Policies" as SecurityCheck
}

' Infraestructura Externa (Servicios Nube)
package "Infraestructura Externa (Cloud Services)" as InfraExt <<externa>> {
    node "Supabase Auth (SSO)" as ExtAuth
    node "PostgreSQL DB" as ExtDB
    node "Cloudinary CDN" as ExtCloudinary
    node "Hugging Face Spaces (YOLOv8)" as ExtYOLO
    node "OpenAI / Claude API" as ExtLLM
    node "Resend SMTP Server" as ExtResend
}

' ── ORDENACIÓN VISUAL (Hidden links para centrar verticalmente) ──
Capa1 -[hidden]down-> Capa2
Capa2 -[hidden]down-> Capa3
Capa3 -[hidden]down-> Capa4
Capa4 -[hidden]down-> Capa5

' ── RELACIONES E IMPORTACIONES ──────────────────────────

' Frontend: Capa 1 -> Capa 2
Capa1 ..> Capa2 : "«importa vistas»"
AppAnalisis ..> CompAnalisis
AppHistorial ..> CompHistorial
AppCatalogo ..> CompCatalogo
AppDashboard ..> CompDashboard
AppPerfil ..> CompPerfil
AppComparar ..> CompComparar
LayoutGlobal ..> CompUI

' Frontend: Capa 2 -> Capa 3
Capa2 ..> Capa3 : "«usa hooks para lógica»"
CompUI ..> HookAuth
CompAnalisis ..> HookAnalisis
CompHistorial ..> HookHistorial
CompPerfil ..> HookAuth

' Comunicación Frontend-Backend: Capa 3 -> Capa 4
Capa3 ..> Capa4 : "«fetch HTTP REST / JSON»"

' Backend: Capa 4 -> Capa 5
Capa4 ..> Capa5 : "«importa adaptadores»"
APIAuth ..> LibSupabase
APIAnalisis ..> LibSupabase
APIAnalisis ..> LibCloudinary
APIAnalisis ..> LibHF
APIAnalisis ..> LibIAGen
APIHistorial ..> LibSupabase
APIHistorial ..> LibCloudinary
APINotif ..> LibSupabase

' Infraestructura: Capa 5 -> Cloud Services
Capa5 ...> InfraExt : "«conecta vía HTTPS / SDK»"
LibSupabase --> ExtAuth
LibSupabase --> ExtDB
LibCloudinary --> ExtCloudinary
LibHF --> ExtYOLO
LibIAGen --> ExtLLM

' Transversal y Seguridad
CapaTrans ..> Capa1 : "«controla rutas»"
CapaTrans ..> Capa5 : "«valida JWT y RLS»"
SecurityCheck --> ExtAuth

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
