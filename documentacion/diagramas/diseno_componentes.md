# Diseño de Software — Diagrama de Componentes

Este documento detalla en **lenguaje técnico** el Diagrama de Componentes de **OlivoScan**, ilustrando las piezas físicas de software (módulos, librerías, bases de datos y APIs externas) que interactúan a través de puertos e interfaces específicas.

---

## 1. Definición de los Componentes y sus Interfaces (Lenguaje Técnico)

El sistema se compone de varios subsistemas y componentes físicos empaquetados e integrados:

1. **Componente Cliente Web (Next.js React Bundle)**: Corre en el navegador del usuario y gestiona la visualización del panel, carga de fotos y visualización de diagnósticos.
2. **Componente de Reportabilidad Local (PDF Generator)**: Un módulo embebido en el cliente (`lib/pdf.js`) que compila la vista en reportes descargables.
3. **Componente Backend API Controller (Next.js API Routes)**: Ejecutado de manera Serverless, valida las peticiones HTTP REST, controla la lógica de negocio y coordina la comunicación segura con terceros.
4. **Componente Supabase SDK (Cliente-Servidor)**: Componente que envuelve el cliente Postgres de Supabase para transacciones directas u operaciones backend.
5. **Componente Cloudinary SDK**: Empleado para la carga y entrega de archivos binarios de imágenes de las hojas de olivo.
6. **Componente FastAPI / YOLOv8 (Hugging Face)**: Microservicio externo que encapsula el modelo entrenado y procesa las imágenes.
7. **Componente IA Generativa Client**: Módulo de API para la consulta y obtención de textos terapéuticos e instructivos fitosanitarios.
8. **Componente Base de Datos Relacional (PostgreSQL)**: Servidor de base de datos remoto de Supabase.

---

## 2. Diagrama de Componentes (PlantUML)

A continuación, se define el diagrama de componentes UML con sus puertos e interfaces de comunicación:

```plantuml
@startuml "Diagrama de Componentes OlivoScan"
skinparam TitleFontSize 16
skinparam roundcorner 5
skinparam componentStyle uml2

' Paleta de colores para los componentes
skinparam component {
    BackgroundColor #FFFDE7
    BorderColor #FBC02D
    ArrowColor #F57F17
}

title Diagrama de Componentes de Software e Interfaces

package "Cliente (Browser / Web App)" {
    component [Frontend UI\n(React Pages & Components)] as CompUI #E8F5E9
    component [PDF Generator\n(jsPDF & html2canvas)] as CompPDF #E8F5E9
}

package "Servidor de Aplicación (Next.js BFF)" {
    component [API Router\n(HTTP Routes & Controllers)] as CompAPI #FFF9C4
    component [Supabase JS SDK\n(Client & Service)] as CompSupaSDK #E0F2F1
    component [Cloudinary Node SDK] as CompCloudinarySDK #E0F2F1
    component [AI Models Connector\n(OpenAI/Claude SDK)] as CompAISDK #E0F2F1
}

' Interfaces expuestas (Puertos/Sockets)
interface "HTTPS REST API" as IntfAPI
interface "Supabase Auth & PostgREST" as IntfSupaDirect
interface "Cloudinary API" as IntfCloudinary
interface "Hugging Face Inferencia API" as IntfHF
interface "LLM API (OpenAI/Anthropic)" as IntfLLM
interface "PostgreSQL DB Link" as IntfDB

' --- CONEXIONES ENTRE COMPONENTES ---

' El Frontend se comunica con el enrutador de API de Next.js y genera PDFs locales
CompUI ..> IntfAPI : "Solicita procesamiento\n(HTTP/JSON)"
CompAPI -up- IntfAPI

CompUI ..> CompPDF : "Invoca renderizado\n(local)"

' El Frontend usa Supabase para Auth y consultas rápidas directamente con RLS
CompUI ..> IntfSupaDirect : "Consulta sesión\ny perfil"

' En el Backend, el controlador API de Next.js coordina los SDKs locales
CompAPI ..> CompSupaSDK : "Persistencia y RLS bypass"
CompAPI ..> CompCloudinarySDK : "Envía archivo binario"
CompAPI ..> CompAISDK : "Solicita sugerencias"

' Conexiones de los SDKs del servidor con las APIs externas en la Nube
CompSupaSDK ..> IntfSupaDirect : "Transacciones seguras"
SupabaseAuthService -up- IntfSupaDirect
SupabaseDatabase -up- IntfDB
SupabaseAuthService ..> SupabaseDatabase : "Sincroniza"

CompCloudinarySDK ..> IntfCloudinary : "Carga y optimiza"
CloudinaryServer -up- IntfCloudinary

CompAPI ..> IntfHF : "Envía URL de imagen"
HuggingFaceSpace -up- IntfHF

CompAISDK ..> IntfLLM : "Prompt de plaga"
LLMProvider -up- IntfLLM

' Servidores en la Nube / Infraestructura
package "Infraestructura Cloud de Supabase" #C8E6C9 {
    component [Supabase Auth Service] as SupabaseAuthService #FFFFFF
    component [PostgreSQL Database] as SupabaseDatabase #FFFFFF
}

package "Servicios Externos (Nube)" #ECEFF1 {
    component [Cloudinary Server CDN] as CloudinaryServer #FFFFFF
    component [Hugging Face Space\n(YOLOv8 & FastAPI)] as HuggingFaceSpace #FFFFFF
    component [Generative AI Provider\n(Claude / OpenAI)] as LLMProvider #FFFFFF
}

@enduml
```

---

## 3. Descripción de Interfaces y Protocolos de Comunicación

* **Interface `HTTPS REST API`**: Es expuesta por Next.js a través de sus API Routes. Procesa peticiones HTTP con verbos semánticos (`GET`, `POST`, `PUT`) utilizando payloads codificados en JSON y devolviendo cabeceras HTTP estándar.
* **Interface `Supabase Auth & PostgREST`**: Es la API autogenerada por Supabase en el puerto HTTPS. Traduce llamadas de biblioteca de Javascript directamente a sentencias SQL y valida tokens JWT del usuario contra las reglas RLS configuradas.
* **Interface `Hugging Face Inferencia API`**: Es un endpoint REST expuesto por un servidor FastAPI que corre dentro del Space de Hugging Face. Recibe la URL de la imagen en formato JSON, ejecuta la predicción mediante PyTorch y YOLOv8 en CPU, y devuelve un objeto JSON estructurado con la etiqueta, severidad y porcentaje de confianza.
* **Interface `LLM API`**: API REST HTTPS segura que acepta prompts estructurados de sistema y usuario, y devuelve respuestas de texto en formato markdown con las recomendaciones orgánicas y químicas.
