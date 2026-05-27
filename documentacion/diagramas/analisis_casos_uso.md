# Análisis de Requerimientos — Diagrama de Casos de Uso y Especificación

Este documento detalla los **Casos de Uso** del sistema **OlivoScan**, estructurados a través de un Diagrama de Paquetes y Casos de Uso en PlantUML, alineados completamente con la especificación de los 12 Requerimientos Funcionales (RF).

---

## 1. Diagrama de Paquetes y Casos de Uso (PlantUML)

El diagrama a continuación representa los límites del sistema, los actores involucrados (tanto humanos como sistemas externos) y las interacciones para cada caso d```plantuml
@startuml "Diagrama de Casos de Uso - OlivoScan"
left to right direction

skinparam packageStyle rectangle
skinparam roundcorner 15
skinparam actorStyle awesome
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 12

' ── ACTORES ──────────────────────────────────────────────
skinparam actor {
    BackgroundColor<<humano>> #E8F5E9
    BorderColor<<humano>> #2E7D32
    FontColor<<humano>> #1B5E20
    BackgroundColor<<sistema>> #E3F2FD
    BorderColor<<sistema>> #1565C0
    FontColor<<sistema>> #0D47A1
}

' ── PAQUETES ─────────────────────────────────────────────
skinparam package {
    BackgroundColor<<auth>>      #FFF8E1
    BorderColor<<auth>>          #F9A825
    FontColor<<auth>>            #E65100
    BackgroundColor<<analisis>>  #E8F5E9
    BorderColor<<analisis>>      #388E3C
    FontColor<<analisis>>        #1B5E20
    BackgroundColor<<historial>> #E3F2FD
    BorderColor<<historial>>     #1565C0
    FontColor<<historial>>       #0D47A1
    BackgroundColor<<catalogo>>  #F3E5F5
    BorderColor<<catalogo>>      #7B1FA2
    FontColor<<catalogo>>        #4A148C
    BackgroundColor<<dashboard>> #FCE4EC
    BorderColor<<dashboard>>     #C62828
    FontColor<<dashboard>>       #B71C1C
}

' ── CASOS DE USO ─────────────────────────────────────────
skinparam usecase {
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

' ── ACTORES ──────────────────────────────────────────────
actor "Usuario\nVisitante" as ActorVisitante <<humano>>
actor "Agricultor"         as ActorUsuario  <<humano>>

actor "YOLOv8\n(Detección IA)"    as ActorYOLO       <<sistema>>
actor "LLM\n(IA Generativa)"      as ActorLLM        <<sistema>>
actor "Resend\n(Correo)"          as ActorCorreo     <<sistema>>
actor "Cloudinary\n(CDN Imágenes)" as ActorCloudinary <<sistema>>

ActorVisitante <|-down- ActorUsuario

' ── SISTEMA ──────────────────────────────────────────────
rectangle "Sistema OlivoScan" #F9FBE7 {

    package "Autenticación y Perfil\n(RF-009, RF-010)" <<auth>> {
        usecase "UC-01\nRegistrar cuenta"       as UC_Reg
        usecase "UC-02\nIniciar sesión"         as UC_Login
        usecase "UC-03\nActualizar perfil"      as UC_Perfil
        usecase "UC-04\nRestablecer contraseña" as UC_Recuperar
    }

    package "Análisis y Detección\n(RF-001 a RF-004)" <<analisis>> {
        usecase "UC-05\nCapturar / cargar imagen"        as UC_Subir
        usecase "UC-06\nComprimir imagen en cliente"     as UC_Comprimir
        usecase "UC-07\nAnalizar imagen de hoja"         as UC_Analizar
        usecase "UC-08\nVisualizar diagnóstico"          as UC_Visualizar
        usecase "UC-09\nGenerar recomendaciones"         as UC_Recomendar
        usecase "UC-10\nConfirmar diagnóstico / feedback" as UC_Feedback
        usecase "UC-11\nAgregar notas de campo"          as UC_Notas
    }

    package "Historial y Comparación\n(RF-005, RF-006, RF-012)" <<historial>> {
        usecase "UC-12\nConsultar historial"         as UC_Historial
        usecase "UC-13\nComparar análisis evolutivo" as UC_Comparar
        usecase "UC-14\nExportar reporte a PDF"      as UC_PDF
        usecase "UC-15\nCompartir diagnóstico"       as UC_Compartir
        usecase "UC-16\nEliminar registro"           as UC_Eliminar
    }

    package "Catálogo y Alertas\n(RF-004, RF-007)" <<catalogo>> {
        usecase "UC-17\nConsultar catálogo de plagas" as UC_Catalogo
        usecase "UC-18\nRecibir alertas estacionales" as UC_Alertas
    }

    package "Dashboard y Notificaciones\n(RF-008, RF-011)" <<dashboard>> {
        usecase "UC-19\nVisualizar métricas"      as UC_Dashboard
        usecase "UC-20\nGestionar notificaciones" as UC_Notif
    }
}

' ── VISITANTE ────────────────────────────────────────────
ActorVisitante --> UC_Reg
ActorVisitante --> UC_Recuperar

' ── AGRICULTOR ───────────────────────────────────────────
ActorUsuario --> UC_Login
ActorUsuario --> UC_Perfil
ActorUsuario --> UC_Subir
ActorUsuario --> UC_Feedback
ActorUsuario --> UC_Notas
ActorUsuario --> UC_Historial
ActorUsuario --> UC_Comparar
ActorUsuario --> UC_PDF
ActorUsuario --> UC_Compartir
ActorUsuario --> UC_Eliminar
ActorUsuario --> UC_Catalogo
ActorUsuario --> UC_Alertas
ActorUsuario --> UC_Dashboard
ActorUsuario --> UC_Notif

' ── INCLUSIONES ──────────────────────────────────────────
UC_Subir      ..> UC_Comprimir  : <<include>>
UC_Subir      ..> UC_Analizar   : <<include>>
UC_Analizar   ..> UC_Visualizar : <<include>>
UC_Visualizar ..> UC_Recomendar : <<include>>

' ── SISTEMAS EXTERNOS ────────────────────────────────────
UC_Analizar   --> ActorYOLO        : "Detección de plaga"
UC_Analizar   --> ActorCloudinary  : "Sube imagen"
UC_Recomendar --> ActorLLM         : "Sugerencias fitosanitarias"
UC_Recuperar  --> ActorCorreo      : "Envía token JWT"
UC_Eliminar   --> ActorCloudinary  : "Elimina imagen"
@enduml
```


---

## 2. Especificación en Lenguaje Natural de los Casos de Uso

A continuación se detallan los casos de uso principales del flujo del negocio y soporte:

### Paquete de Autenticación y Perfil
* **UC-01: Registrar Cuenta**: Permite a un nuevo usuario crear su cuenta en la plataforma ingresando nombre, correo electrónico y contraseña. Se almacena en la tabla `usuarios` mediante Supabase Auth.
* **UC-02: Iniciar Sesión**: Valida las credenciales del usuario visitante. Si son correctas, retorna un token de sesión JWT y redirige al Dashboard principal.
* **UC-03: Actualizar Datos de Perfil**: El usuario puede actualizar su nombre, foto de perfil (alojada en Cloudinary) y zona geográfica para alertas regionales de plagas.
* **UC-04: Restablecer Contraseña**: Envía de forma segura un correo de recuperación al email del usuario utilizando el servicio Resend y Supabase Auth.

### Paquete de Análisis y Detección
* **UC-05: Capturar / Cargar Imagen**: Módulo interactivo en el que el agricultor selecciona o toma una foto de una hoja de olivo (JPG/PNG < 10 MB). 
* **UC-06: Comprimir Imagen en Cliente**: Involucrado de manera obligatoria (`<<include>>`) en `UC-05`. El navegador del agricultor redimensiona la imagen a un máximo de 1200px y una calidad del 85% para optimizar el consumo de red en el campo (reduciéndola a < 400KB).
* **UC-07: Analizar Imagen de Hoja**: Se sube la foto optimizada a Cloudinary y se llama al backend, el cual a su vez invoca al modelo de visión artificial YOLOv8 alojado en Hugging Face Spaces para clasificar la muestra.
* **UC-08: Visualizar Diagnóstico y Datos**: Despliega la plaga identificada, porcentaje de confianza, severidad y descripción técnica en pantalla.
* **UC-09: Generar Recomendaciones de Tratamiento**: Proceso asíncrono (`<<include>>` por `UC-08`) que solicita sugerencias fitosanitarias ecológicas y químicas personalizadas a la API del LLM basándose en la plaga y severidad detectada.
* **UC-10: Confirmar Diagnóstico / Feedback**: Permite al agricultor calificar la precisión del diagnóstico e indicar de forma voluntaria la plaga real para la mejora del modelo.
* **UC-11: Agregar Notas de Campo**: El usuario añade comentarios adicionales sobre el estado de la parcela, clima o tratamientos previos.

### Paquete de Historial y Comparación
* **UC-12: Consultar Historial con Filtros**: Carga la base de datos de análisis del usuario en una lista filtrable por fecha, tipo de plaga o nivel de severidad.
* **UC-13: Comparar Análisis Evolutivo (Tiempo Real)**: Permite seleccionar un análisis histórico como referencia base y capturar/subir una nueva foto al instante. El sistema evalúa el progreso de la infección lado a lado y emite una conclusión evolutiva automatizada (mejoría, estabilidad o empeoramiento).
* **UC-14: Exportar Reporte a PDF**: Genera y descarga un reporte en PDF local de forma directa en el cliente mediante jsPDF + html2canvas.
* **UC-15: Compartir Enlace de Diagnóstico**: Crea una URL de consulta pública única y segura para que un agrónomo externo pueda ver los detalles sin loguearse.
* **UC-16: Eliminar Registro de Historial**: Elimina de forma definitiva un diagnóstico del historial. Involucra la eliminación del registro de Supabase y el borrado físico del archivo binario en Cloudinary a través de su `public_id`.

### Paquete de Catálogo y Alertas
* **UC-17: Consultar Catálogo de Plagas**: Acceso al catálogo educativo con fichas descriptivas, imágenes de referencia y tratamientos típicos.
* **UC-18: Recibir Alertas Estacionales**: Notificaciones proactivas basadas en la fecha del año y la zona geográfica registrada por el agricultor.

### Paquete de Dashboard y Notificaciones
* **UC-19: Visualizar Métricas en Dashboard**: Pantalla de control agregada con gráficos de tendencias de plagas por mes e indicadores clave de riesgo.
* **UC-20: Gestionar Notificaciones**: Panel del Navbar para visualizar alertas del sistema y marcarlas individualmente como leídas, actualizando el estado de forma inmediata.
