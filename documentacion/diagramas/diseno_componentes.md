# Diseño de Software — Diagrama de Componentes del Módulo de Análisis

Este documento detalla en **lenguaje técnico** el Diagrama de Componentes de **OlivoScan**, enfocado en la estructura interna y la comunicación del Módulo de Análisis y Diagnóstico de Plagas (el flujo principal del sistema).

---

## 1. Estructura Física del Módulo de Análisis

El flujo de procesamiento de imágenes, inferencia e IA generativa está estructurado de manera desacoplada en el proyecto:

* **Vista (components/analisis/)**: Componentes visuales encargados de capturar la muestra de hoja (`SubirImagen.jsx`), mostrar los resultados (`ResultadoDiagnostico.jsx`), capturar notas (`NotasAnalisis.jsx`) y renderizar los tratamientos (`RecomendacionTratamiento.jsx`).
* **Lógica (hooks/)**: El custom hook `useAnalisis.js` que centraliza el estado reactivo de carga, manejo de errores de red y envío de notas, y `useAuth.js` que provee el token de sesión JWT del agricultor.
* **Controlador Backend / Datos (app/api/analisis/)**: Endpoint serverless (`api/analisis/route.js`) que actúa como BFF (Backend-for-Frontend), coordinando las llamadas de autenticación, almacenamiento, inferencia de visión e IA generativa.
* **Componentes Compartidos (components/ui/)**: Componentes visuales de interfaz común (`Navbar.jsx`, `Button.jsx`, `Card.jsx`).
* **Infraestructura (lib/)**: Adaptadores del SDK de Supabase, Cloudinary, Hugging Face (FastAPI/YOLOv8) y la API de modelos generativos (OpenAI/Claude).

---

## 2. Diagrama de Componentes (PlantUML)

A continuación se define el diagrama de componentes internos que muestra el flujo físico de comunicación del módulo, estructurado de acuerdo al modelo del proyecto:

```plantuml
@startuml "Diagrama de Componentes - Análisis y Diagnóstico"
left to right direction

skinparam roundcorner 10
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 12

' ── ESTILOS DE PAQUETES Y COMPONENTES ─────────────────────
skinparam package {
    BackgroundColor<<vista>>        #E3F2FD  ' Vista: Celeste
    BorderColor<<vista>>            #0D47A1
    FontColor<<vista>>              #0D47A1

    BackgroundColor<<logica>>       #F3E5F5  ' Logica: Morado
    BorderColor<<logica>>           #4A148C
    FontColor<<logica>>             #4A148C

    BackgroundColor<<datos>>        #FFF8E1  ' Datos/Controlador: Amarillo
    BorderColor<<datos>>            #F57F17
    FontColor<<datos>>              #F57F17

    BackgroundColor<<compartidos>>  #E0F2F1  ' Compartidos: Verde Menta
    BorderColor<<compartidos>>      #004D40
    FontColor<<compartidos>>        #004D40

    BackgroundColor<<infra>>        #FBE9E7  ' Infraestructura: Naranja
    BorderColor<<infra>>            #D84315
    FontColor<<infra>>              #D84315
}

skinparam component {
    BackgroundColor #FFFFFF
    BorderColor #90A4AE
    FontColor #263238
    BorderThickness 1.5
}

skinparam arrow {
    Color #546E7A
    FontColor #37474F
    FontSize 10
}

' ── VISTA (components/analisis/) ──────────────────────────
package "Vista\n(components/analisis/)" <<vista>> {
    component [SubirImagen.jsx] as CompSubir
    component [ResultadoDiagnostico.jsx] as CompResultado
    component [NotasAnalisis.jsx] as CompNotas
    component [RecomendacionTratamiento.jsx] as CompRecomendar
}

' ── LOGICA (hooks/) ───────────────────────────────────────
package "Logica\n(hooks/)" <<logica>> {
    component [useAnalisis.js] as HookAnalisis
    component [useAuth.js] as HookAuth
}

' ── DATOS Y CONTROLADOR (app/api/analisis/) ───────────────
package "Datos y Controlador\n(app/api/analisis/)" <<datos>> {
    component [api/analisis/route.js] as ApiAnalisis
}

' ── COMPARTIDOS (components/ui/) ──────────────────────────
package "Compartidos\n(components/ui/ & navbar/)" <<compartidos>> {
    component [Navbar.jsx] as CompNavbar
    component [Card.jsx] as CompCard
    component [Button.jsx] as CompButton
}

' ── INFRAESTRUCTURA (lib/) ────────────────────────────────
package "Infraestructura\n(lib/)" <<infra>> {
    component [supabase.js] as LibSupa
    component [cloudinary.js] as LibCloud
    component [huggingface.js] as LibHF
    component [ia-generativa.js] as LibIAGen
}

' ── NOTAS DE DETALLE (Amarillas) ──────────────────────────
note right of HookAnalisis
  **Archivo: useAnalisis.js**
  Gestiona el estado reactivo del
  diagnóstico actual, notas de campo,
  mensajes de carga y errores del proceso.
end note

note right of ApiAnalisis
  **Archivo: api/analisis/route.js**
  Orquesta la llamada a Cloudinary para
  el archivo binario, Hugging Face para
  visión artificial, el LLM para el tratamiento
  y Supabase para guardar el registro.
end note

' ── FLUJOS Y DEPENDENCIAS ───────────────────────────────

' Vista -> Logica (Importación de datos y hooks)
CompSubir ..> HookAnalisis : "envía imagen a analizar"
CompResultado ..> HookAnalisis : "lee datos de plaga"
CompNotas ..> HookAnalisis : "registra notas"
CompRecomendar ..> HookAnalisis : "obtiene tratamientos"

' Vista -> Compartidos (Uso de primitivos UI y Navbar)
CompSubir ..> CompButton : "usa"
CompResultado ..> CompCard : "usa"
CompNavbar ..> HookAuth : "consulta sesión"

' Logica -> API Routes / Datos
HookAnalisis ..> ApiAnalisis : "petición HTTP POST\n(fetch REST/JSON)"

' Controlador -> Infraestructura
ApiAnalisis ..> LibSupa : "inserta registro"
ApiAnalisis ..> LibCloud : "sube binario"
ApiAnalisis ..> LibHF : "solicita inferencia YOLO"
ApiAnalisis ..> LibIAGen : "solicita recomendación"

@enduml
```

---

## 3. Interfaces y Flujo de Comunicación del Módulo

* **Carga e Inferencia**: El componente `SubirImagen.jsx` captura la foto, la comprime localmente y delega la ejecución en el hook `useAnalisis.js`. Este ejecuta una llamada HTTP `POST` a `/api/analisis` enviando la imagen en base64 o como FormData.
* **Orquestación en Backend**: La ruta API del backend (`api/analisis/route.js`) recibe la imagen, la sube a Cloudinary y llama a Hugging Face Spaces para correr el modelo YOLOv8. Con el diagnóstico obtenido (tipo de plaga y severidad), consulta la API de modelos de IA Generativa para obtener el texto del tratamiento fitosanitario.
* **Persistencia y UI**: Una vez completados los pasos, el backend guarda el diagnóstico en la base de datos de Supabase y retorna un JSON estructurado con la información. El custom hook actualiza su estado reactivo local, lo que dispara la actualización visual de los componentes de resultado (`ResultadoDiagnostico.jsx`, `RecomendacionTratamiento.jsx`).
