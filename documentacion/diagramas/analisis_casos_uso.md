# Análisis de Requerimientos — Diagrama de Paquetes y Casos de Uso

En esta sección se describe en **lenguaje natural** (el "qué debe hacer" el sistema) el alcance funcional de la plataforma **OlivoScan**, estructurada a través de un Diagrama de Paquetes que organiza los Casos de Uso del sistema.

---

## 1. Descripción de los Paquetes Funcionales (Lenguaje Natural)

El sistema **OlivoScan** organiza sus capacidades operativas en cinco áreas o paquetes funcionales:

1. **Paquete de Autenticación y Perfil**: Resuelve la creación de cuentas, el inicio de sesión seguro, la recuperación de contraseñas y la administración de los datos del agricultor (incluyendo su zona geográfica para alertas personalizadas).
2. **Paquete de Análisis y Detección**: Es el núcleo del sistema. Permite la carga optimizada de fotos de hojas de olivo, interactúa con el motor de visión artificial para dar un diagnóstico inicial, y permite al usuario registrar notas de campo y corregir el diagnóstico para retroalimentar la IA.
3. **Paquete de Historial y Comparación**: Almacena todos los análisis realizados por el usuario para consultas posteriores, permitiendo realizar búsquedas dinámicas, comparar la evolución temporal de la salud de una planta y exportar reportes en PDF o compartirlos mediante enlaces públicos.
4. **Paquete de Catálogo y Alertas**: Actúa como biblioteca educativa del cultivo del olivo, ofreciendo fichas técnicas de plagas más comunes y generando avisos preventivos basados en la estacionalidad del año y la ubicación.
5. **Paquete de Dashboard (Panel de Control)**: Proporciona una vista agregada y estadística de los diagnósticos, facilitando al agricultor identificar la incidencia de plagas y meses críticos mediante gráficos y tarjetas de resumen.

---

## 2. Diagrama de Paquetes y Casos de Uso (PlantUML)

A continuación se presenta el código PlantUML que integra el Diagrama de Paquetes de Negocio con los respectivos Diagramas de Casos de Uso detallados por paquete y las interacciones con los actores.

```plantuml
@startuml "Diagrama de Paquetes y Casos de Uso"
skinparam packageStyle frame
skinparam handwritten false
skinparam roundcorner 10
skinparam actorStyle awesome

' Estilos visuales
skinparam BoxPadding 10
skinparam ParticipantPadding 10
skinparam NoteBackgroundColor #FEF9E7
skinparam NoteBorderColor #F4D03F

' Paleta de colores inspirada en OlivoScan (Tonos Olivo y Tierra)
skinparam package {
    BackgroundColor<<Modulo>> #F1F8E9
    BorderColor<<Modulo>> #689F38
    ArrowColor #558B2F
}
skinparam usecase {
    BackgroundColor #FFFFFF
    BorderColor #558B2F
    ArrowColor #558B2F
}

' Actores del Sistema
actor "Usuario Visitante" as ActorVisitante
actor "Agricultor / Técnico" as ActorUsuario
actor "Sistema de IA (YOLO)" as ActorYOLO <<Sistema>>
actor "IA Generativa" as ActorLLM <<Sistema>>
actor "Servicio de Correo" as ActorCorreo <<Sistema>>

' Relación de roles
ActorUsuario -up-|> ActorVisitante

package "Sistema OlivoScan" {

    ' --- PAQUETE AUTENTICACION ---
    package "Paquete Autenticación y Perfil" <<Modulo>> #E8F5E9 {
        usecase "UC-01: Registrarse" as UC_Reg
        usecase "UC-02: Iniciar Sesión" as UC_Login
        usecase "UC-03: Gestionar Perfil" as UC_Perfil
        usecase "UC-04: Recuperar Contraseña" as UC_Recuperar
    }

    ' --- PAQUETE DETECCION ---
    package "Paquete Análisis y Detección" <<Modulo>> #E0F2F1 {
        usecase "UC-05: Cargar y Comprimir Imagen" as UC_Subir
        usecase "UC-06: Analizar Imagen de Hoja" as UC_Analizar
        usecase "UC-07: Consultar Recomendaciones de Tratamiento" as UC_Recomendar
        usecase "UC-08: Confirmar Diagnóstico y Feedback" as UC_Feedback
        usecase "UC-09: Agregar Notas de Campo" as UC_Notas
    }

    ' --- PAQUETE HISTORIAL ---
    package "Paquete Historial y Reportes" <<Modulo>> #FFF3E0 {
        usecase "UC-10: Consultar Historial de Análisis" as UC_Historial
        usecase "UC-11: Comparar Análisis del Olivo" as UC_Comparar
        usecase "UC-12: Exportar Reporte a PDF" as UC_PDF
        usecase "UC-13: Compartir Enlace de Diagnóstico" as UC_Compartir
    }

    ' --- PAQUETE CATALOGO ---
    package "Paquete Catálogo y Alertas" <<Modulo>> #F3E5F5 {
        usecase "UC-14: Consultar Fichas de Plagas" as UC_Catalogo
        usecase "UC-15: Recibir Alertas Estacionales" as UC_Alertas
    }

    ' --- PAQUETE DASHBOARD ---
    package "Paquete Dashboard" <<Modulo>> #ECEFF1 {
        usecase "UC-16: Visualizar Estadísticas Generales" as UC_Estadisticas
    }
}

' Relaciones de Actores con Casos de Uso

' Visitante
ActorVisitante --> UC_Reg
ActorVisitante --> UC_Login
ActorVisitante --> UC_Recuperar

' Agricultor/Técnico
ActorUsuario --> UC_Perfil
ActorUsuario --> UC_Subir
ActorUsuario --> UC_Feedback
ActorUsuario --> UC_Notas
ActorUsuario --> UC_Historial
ActorUsuario --> UC_Comparar
ActorUsuario --> UC_PDF
ActorUsuario --> UC_Compartir
ActorUsuario --> UC_Catalogo
ActorUsuario --> UC_Alertas
ActorUsuario --> UC_Estadisticas

' Relaciones entre Casos de Uso e Inclusiones/Extensiones
UC_Subir <.. UC_Analizar : <<include>>
UC_Analizar ..> UC_Recomendar : <<include>>

' Interacciones con Sistemas Externos (Actores de Soporte)
UC_Analizar --> ActorYOLO : "Solicita detección"
UC_Recomendar --> ActorLLM : "Solicita tratamiento IA"
UC_Recuperar --> ActorCorreo : "Envía correo de recuperación"

@enduml
```

---

## 3. Especificación en Lenguaje Natural de los Casos de Uso Clave

### UC-05: Cargar y Comprimir Imagen
* **Qué hace:** Permite al agricultor seleccionar una fotografía desde su galería o tomarla directamente con la cámara. El sistema valida que sea JPG/PNG de menos de 10 MB, y antes de enviarla al servidor, realiza una compresión y redimensión automática a un máximo de 1200px para optimizar los datos móviles en el campo. Se muestra una previsualización de confirmación con la opción de cambiarla.

### UC-06: Analizar Imagen de Hoja
* **Qué hace:** Una vez que el usuario presiona "Analizar", el sistema procesa la imagen cargada de forma asíncrona subiéndola al almacenamiento, invocando el modelo YOLOv8 para identificar si la hoja padece Mosca del olivo, Cochinilla, Prays u otra plaga. Retorna el nombre de la plaga, la descripción técnica de la afectación, el porcentaje de confianza y el grado de severidad.

### UC-07: Consultar Recomendaciones de Tratamiento
* **Qué hace:** Tomando el diagnóstico obtenido del análisis de la plaga y su severidad, solicita de manera asíncrona a un motor de Inteligencia Artificial Generativa las sugerencias de control ecológico u orgánico y químico específicas para esa afectación, mostrándolas en un panel detallado para que el agricultor sepa qué acciones tomar.

### UC-08: Confirmar Diagnóstico y Feedback
* **Qué hace:** Con el fin de mejorar continuamente el modelo, el usuario tiene la opción de confirmar si la plaga detectada por el software es correcta. En caso contrario, puede seleccionar de un listado la plaga real que identifique en su campo, sirviendo esto como retroalimentación.
