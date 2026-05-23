# Análisis de Interfaz — Prototipo del Menú Principal

Esta sección detalla el diseño conceptual del menú principal del sistema **OlivoScan**, describiendo en **lenguaje natural** ("qué debe hacer" la interfaz) su organización y el flujo de navegación de los agricultores.

---

## 1. Organización del Menú Principal (Lenguaje Natural)

La navegación del sistema está centralizada en una barra superior responsiva (adaptada a computadoras y teléfonos móviles en campo) que se muestra a los usuarios autenticados. Sus opciones principales son:

* **Logotipo / Marca (OlivoScan)**: Ubicado en la esquina izquierda. Al hacer clic, redirige a la página de bienvenida pública (Home) del sistema.
* **Dashboard (Panel de Control)**: La pantalla de bienvenida del agricultor. Debe mostrar de forma gráfica e inmediata la situación general de sus olivares (número total de análisis, alertas activas y tendencias mensuales).
* **Análisis (Nueva Detección)**: El punto de acceso al flujo principal. Debe permitir la carga, compresión y previsualización de imágenes antes de enviarlas a procesar por IA.
* **Historial**: Un repositorio de fácil acceso para revisar y filtrar análisis pasados, comparar dos imágenes de la misma planta y descargar reportes.
* **Catálogo**: La sección educativa y de consulta rápida sobre plagas del olivo y alertas de prevención basadas en la temporada y geografía.
* **Notificaciones (Campana)**: Un menú desplegable interactivo que resalta con un indicador rojo cuando hay alertas de severidad grave o análisis completados recientemente.
* **Perfil de Usuario**: Muestra la inicial o foto del usuario y permite acceder a la configuración de su cuenta o cerrar sesión.

---

## 2. Mapa de Navegación del Menú Principal (PlantUML)

Este diagrama modela la jerarquía de navegación a partir del menú principal y cómo se distribuyen los módulos funcionales a los que accede el agricultor.

```plantuml
@startuml "Navegación del Menú Principal"
skinparam TitleFontSize 16
skinparam defaultFontName Arial

' Paleta de colores suaves
skinparam activity {
    BackgroundColor #FFFFFF
    BorderColor #689F38
    ArrowColor #558B2F
    StartColor #689F38
    EndColor #689F38
}

title Estructura de Navegación y Transición de Menús

(*) --> "Página de Inicio / Landing"

"Página de Inicio / Landing" --> "Iniciar Sesión / Registro"

"Iniciar Sesión / Registro" --> "Menú Principal (Autenticado)"

partition "Menú Principal - Barra de Navegación" {
    
    "Menú Principal (Autenticado)" --> "1. Dashboard (Panel)"
    "1. Dashboard (Panel)" --> "Ver Tarjetas Resumen"
    "1. Dashboard (Panel)" --> "Ver Gráfica de Plagas"
    
    "Menú Principal (Autenticado)" --> "2. Análisis (Nueva Inferencia)"
    "2. Análisis (Nueva Inferencia)" --> "Subir/Capturar Imagen"
    "Subir/Capturar Imagen" --> "Ver Diagnóstico IA"
    "Ver Diagnóstico IA" --> "Generar Tratamiento"
    "Ver Diagnóstico IA" --> "Registrar Notas y Feedback"
    
    "Menú Principal (Autenticado)" --> "3. Historial"
    "3. Historial" --> "Listar Diagnósticos Previos"
    "3. Historial" --> "Filtrar por plaga, fecha o severidad"
    "3. Historial" --> "Comparar dos análisis"
    "3. Historial" --> "Exportar Reporte a PDF"
    "3. Historial" --> "Compartir enlace externo"
    
    "Menú Principal (Autenticado)" --> "4. Catálogo Fitosanitario"
    "4. Catálogo Fitosanitario" --> "Consultar fichas técnicas de plagas"
    "4. Catálogo Fitosanitario" --> "Revisar Alertas de prevención"
    
    "Menú Principal (Autenticado)" --> "5. Menú de Perfil"
    "5. Menú de Perfil" --> "Actualizar Datos Personales"
    "5. Menú de Perfil" --> "Cambiar Contraseña"
    "5. Menú de Perfil" --> "Cerrar Sesión" --> "Página de Inicio / Landing"

    "Menú Principal (Autenticado)" --> "6. Panel de Notificaciones (Campana)"
    "6. Panel de Notificaciones (Campana)" --> "Marcar como leídas"
    "6. Panel de Notificaciones (Campana)" --> "Redirigir a análisis crítico"
}

@enduml
```

---

## 3. Mockup Estructural de la Interfaz (Wireframe Conceptual)

El menú principal está estructurado de la siguiente forma en pantallas de escritorio y dispositivos móviles:

### Vista de Escritorio (Desktop)
```
+-----------------------------------------------------------------------------+
|  [Logo] OlivoScan   [Dashboard]  [Análisis]  [Historial]  [Catálogo]        | [Notif(3)]  [Perfil (B)] [Salir] |
+-----------------------------------------------------------------------------+
|                                                                             |
|  ¡Bienvenido, Bruno!                                                        |
|  Estado de tus cultivos hoy: 1 plaga grave detectada en la zona norte       |
|                                                                             |
|  +---------------------------+  +----------------------------------------+  |
|  |    Tarjetas de Resumen    |  |     Gráfico de Incidencia Mensual      |  |
|  |  Analizados: 34           |  |                                        |  |
|  |  Plagas Graves: 2         |  |  Ene  Feb  Mar  Abr  [May]  Jun  Jul   |  |
|  +---------------------------+  +----------------------------------------+  |
|                                                                             |
+-----------------------------------------------------------------------------+
```

### Vista Móvil (Mobile)
```
+------------------------------------+
|  [= Menu]   [Logo] OlivoScan  [Notif] |
+------------------------------------+
|                                    |
|  [ Menú Lateral Abierto ]          |
|  > Dashboard                       |
|  > Nuevo Análisis                  |
|  > Historial                       |
|  > Catálogo                        |
|  > Mi Perfil                       |
|  --------------------------------- |
|  > Cerrar Sesión                   |
|                                    |
+------------------------------------+
```
- **El botón de menú (hamburguesa)** en móviles se transforma en una "X" para cerrar el menú desplegable que ocupa el ancho de la pantalla y se desliza suavemente hacia abajo.
- **La campana de notificaciones** muestra de inmediato un punto rojo flotante con el número de alertas pendientes de lectura para llamar la atención del usuario hacia los análisis en estado "grave".
