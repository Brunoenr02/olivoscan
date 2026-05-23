# Diseño de Arquitectura — Arquitectura del Sistema

Este documento describe en **lenguaje técnico** la arquitectura física de despliegue y comunicación de **OlivoScan**, estructurada bajo un modelo de arquitectura de tres capas y microservicios externos basados en la nube.

---

## 1. Definición de la Topología de Red y Despliegue (Lenguaje Técnico)

El ecosistema de **OlivoScan** está distribuido geográficamente a través de múltiples proveedores Cloud SaaS y PaaS para garantizar escalabilidad, gratuidad en desarrollo y alta disponibilidad:

1. **Capa Cliente (Navegador del Usuario)**: 
   - Ejecuta el bundle de React compilado. Realiza peticiones seguras HTTPS hacia las rutas de la API de Next.js y abre conexiones directas HTTPS con Supabase para la consulta en tiempo real regulada por Políticas RLS.
2. **Capa Servidor (Vercel Edge & Serverless)**:
   - Aloja el servidor Next.js. Las páginas estáticas e imágenes se sirven mediante Vercel CDN, mientras que la lógica de negocio y las llamadas a APIs con claves secretas privadas corren en Vercel Serverless Functions (Next.js API Routes).
3. **Capa de Infraestructura y Servicios (Multicloud)**:
   - **Supabase**: Provee persistencia de datos (PostgreSQL) y gestión de tokens JWT (Supabase Auth).
   - **Cloudinary CDN**: Almacena las imágenes binarias de las hojas analizadas y perfiles, devolviendo URLs optimizadas para la web.
   - **Hugging Face Spaces**: Ejecuta el contenedor con el modelo YOLOv8 y FastAPI para inferencia de visión artificial.
   - **OpenAI/Claude API**: Ejecuta los modelos de lenguaje (LLM) que generan tratamientos de plagas dinámicos.
   - **Resend**: Gestiona el envío de correos electrónicos transaccionales (restablecimiento de contraseñas).

---

## 2. Diagrama de Arquitectura del Sistema (PlantUML)

A continuación, se define el diagrama de despliegue físico del sistema:

```plantuml
@startuml "Arquitectura de Despliegue del Sistema"
skinparam TitleFontSize 16
skinparam roundcorner 10
skinparam nodeStyle rectangle

' Colores técnicos de la arquitectura
skinparam node {
    BackgroundColor #F8F9FA
    BorderColor #455A64
}
skinparam database {
    BackgroundColor #E8F5E9
    BorderColor #2E7D32
}
skinparam cloud {
    BackgroundColor #ECEFF1
    BorderColor #37474F
}

title Arquitectura Física y Flujos de Comunicación (Despliegue)

node "Dispositivo del Agricultor (Browser / Mobile / Desktop)" as ClientNode #E0F2F1 {
    artifact "React / Next.js Web App\n(Capa Cliente - Frontend)" as ClientApp
}

node "Nube de Vercel (PaaS)" as VercelCloud #E1BEE7 {
    node "Vercel Serverless Platform" as VercelServer {
        artifact "Next.js API Routes\n(Capa Servidor - Backend)" as APIRoutes
    }
    node "Vercel CDN" as CDNNode {
        file "Static Files & HTML/CSS/JS" as StaticAssets
    }
}

cloud "Nube de Supabase (SaaS)" as SupabaseCloud #C8E6C9 {
    database "PostgreSQL DB\n(Esquema: public)" as SupabaseDB
    node "Supabase Auth Service" as SupabaseAuth
}

cloud "Nube de Cloudinary" as CloudinaryCloud #E0F7FA {
    node "Cloudinary Media Server" as CloudinaryStorage
}

cloud "Hugging Face Spaces" as HFCloud #FFF9C4 {
    node "YOLOv8 Inference Server\n(FastAPI / PyTorch)" as HFSpaces
}

cloud "Nube de Modelos de IA" as LLMCloud #FFECB3 {
    node "Anthropic / OpenAI API" as LLMAPI
}

cloud "Servicio de Correo (Resend)" as ResendCloud #FFE0B2 {
    node "Resend SMTP/REST API" as ResendAPI
}

' --- FLUJOS DE COMUNICACIÓN Y PROTOCOLOS ---

' Descarga inicial de la aplicación
ClientNode <.. CDNNode : "1. Descarga Assets\n(HTTPS)"

' Comunicación Cliente -> Servidor Next.js
ClientApp ===> APIRoutes : "2. Peticiones de Negocio\n(HTTPS / REST / JSON)"

' Comunicación Cliente -> Supabase Auth (Manejo de Sesión Directo)
ClientApp --> SupabaseAuth : "3. Token / Registro\n(HTTPS)"
ClientApp --> SupabaseDB : "4. Consultas con RLS\n(PostgREST / HTTPS)"

' Flujos internos desde Next.js API Routes (Backend de Confianza)
APIRoutes ---> CloudinaryStorage : "5. Sube Imagen\n(HTTPS / REST)"
APIRoutes ---> HFSpaces : "6. Inferencia de Plaga\n(HTTPS / POST / JSON)"
APIRoutes ---> LLMAPI : "7. Genera Tratamiento\n(HTTPS / REST / API Key)"
APIRoutes ---> SupabaseDB : "8. Guarda Diagnóstico\n(PostgreSQL protocol)"
SupabaseAuth ..> ResendAPI : "9. Envia Correo\n(SMTP / REST)"

@enduml
```

---

## 3. Seguridad e Intercambio de Datos

* **Control de Acceso Basado en Tokens (JWT)**: La comunicación entre el cliente y Supabase Auth valida la identidad del usuario en cada petición HTTP mediante un token Bearer firmado. Las políticas de **RLS (Row Level Security)** en PostgreSQL garantizan que un usuario solo pueda leer o actualizar registros de la tabla `analisis` o `usuarios` donde `auth.uid() = usuario_id`, bloqueando accesos no autorizados a nivel de base de datos.
* **Aislamiento de Credenciales Sensibles**: Las claves privadas (`CLOUDINARY_API_SECRET`, `OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) se inyectan como variables de entorno del lado del servidor en Vercel, impidiendo que el cliente tenga acceso a ellas en el navegador.
* **Canales Encriptados**: Todo el tráfico viaja obligatoriamente sobre el protocolo de seguridad de la capa de transporte **TLS 1.3 / HTTPS**.
