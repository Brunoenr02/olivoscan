# PLAN INTEGRAL DE PRUEBAS Y GUÍA DE EJECUCIÓN PASO A PASO
## SISTEMA DE DETECCIÓN FITOSANITARIA EN EL CULTIVO DEL OLIVO (OLIVOSCAN)
### Universidad Privada de Tacna — Facultad de Ingeniería — Escuela Profesional de Ingeniería de Sistemas

---

> [!NOTE]  
> **Para el Evaluador / Auditor Externo:**  
> Esta guía ha sido diseñada para permitir a cualquier evaluador, docente, auditor de QA o desarrollador ajeno al proyecto configurar el entorno de pruebas desde cero, ejecutar el 100% de los casos de prueba de forma confiable mediante comandos en PowerShell o Bash, y verificar las evidencias generadas sin requerir conocimientos previos de la arquitectura interna ni credenciales de pago.

---

## ÍNDICE GENERAL

1. [Información General y Objetivos del Plan](#1-información-general-y-objetivos-del-plan)
2. [Requisitos Previos del Sistema](#2-requisitos-previos-del-sistema)
3. [Configuración del Entorno de Pruebas desde Cero](#3-configuración-del-entorno-de-pruebas-desde-cero)
4. [Arquitectura de la Suite de Pruebas y Aislamiento (Mocks)](#4-arquitectura-de-la-suite-de-pruebas-y-aislamiento-mocks)
5. [Guía de Ejecución Rápida (Comandos Globales)](#5-guía-de-ejecución-rápida-comandos-globales)
6. [Modos Interactivos de Ejecución (Visuales y Depuración)](#6-modos-interactivos-de-ejecución-visuales-y-depuración)
7. [Tabla Maestra de Mapeo y Comandos por Caso de Uso (UC-01 a UC-21)](#7-tabla-maestra-de-mapeo-y-comandos-por-caso-de-uso-uc-01-a-uc-21)
8. [Protocolo de Pruebas de Aceptación de Usuario (UAT en Campo)](#8-protocolo-de-pruebas-de-aceptación-de-usuario-uat-en-campo)
9. [Auditoría de Evidencias y Matriz de Pruebas Excel](#9-auditoría-de-evidencias-y-matriz-de-pruebas-excel)
10. [Solución de Problemas Frecuentes (Troubleshooting)](#10-solución-de-problemas-frecuentes-troubleshooting)
11. [Checklist de Evaluación Rápida en 5 Minutos](#11-checklist-de-evaluación-rápida-en-5-minutos)

---

## 1. INFORMACIÓN GENERAL Y OBJETIVOS DEL PLAN

### 1.1. Propósito
El presente documento constituye la especificación formal del **Plan de Pruebas de Software** y la **Guía Operativa de Ejecución** para la plataforma web progresiva **OlivoScan**, desarrollada en el marco del curso Construcción de Software II. 

El objetivo es asegurar que todos los requisitos funcionales (RF-001 al RF-008) y de gestión (RF-009 y RF-010) cumplan con los estándares de calidad de software: correctitud lógica, robustez de integración, usabilidad multidispositivo, tiempos de respuesta óptimos (SLA < 500 ms) y satisfacción agronómica del usuario final.

### 1.2. Alcance y Métricas del Sistema de Pruebas
La suite de pruebas abarca **21 Casos de Uso (UC-01 al UC-21)**, subdivididos en 5 niveles de prueba por cada caso de uso, totalizando **105 Casos de Prueba Oficiales**:

| Nivel de Prueba | Notación | Cantidad | Herramienta Principal | Criterio de Éxito |
|---|:---:|:---:|---|---|
| **Prueba Unitaria** | `CP-CUxx-01` | 21 | Vitest + React Testing Library + JSDOM | 100% assertions aprobadas |
| **Prueba de Integración** | `CP-CUxx-02` | 21 | Vitest + Next.js Route Handlers + Supabase Mock | 100% respuestas HTTP 200/201 correctas |
| **Prueba Funcional E2E** | `CP-CUxx-03` | 21 | Playwright (Desktop Chrome + Mobile Pixel 5) | Flujo completo sin errores DOM ni timeouts |
| **Prueba de Rendimiento** | `CP-CUxx-04` | 21 | Vitest (Concurrencia) + Playwright (Scroll/DOM) | Latencia < 500ms, memoria estable, 0 caídas |
| **Prueba de Aceptación (UAT)** | `CP-CUxx-05` | 21 | Protocolo Operacional en Campo con Agricultores | Conformidad firmada / 100% satisfacción |
| **TOTAL GENERAL** | | **105** | **Suite Integral Automatizada y Guiada** | **100% Aprobada** |

---

## 2. REQUISITOS PREVIOS DEL SISTEMA

Antes de iniciar, verifique que la máquina de pruebas cuente con las siguientes herramientas instaladas:

| Requisito | Versión Mínima | Versión Recomendada | Comprobación en Terminal |
|---|---|---|---|
| **Node.js** | `v18.17.0` | `v20.x LTS` o `v22.x LTS` | `node -v` |
| **npm** | `v9.0.0` | `v10.x` | `npm -v` |
| **Git** | `v2.30.0` | `v2.40.0` o superior | `git --version` |
| **PowerShell** (Windows) | `5.1` | `PowerShell 7.x` | `$PSVersionTable.PSVersion` |
| **Navegador Web** | Google Chrome | Última versión estable | Para visualización e inspección E2E |

> [!TIP]  
> Si se encuentra en sistemas Linux (Ubuntu/Debian) o macOS, todos los comandos descritos en este documento son 100% compatibles sustituyendo las variables de entorno de PowerShell por la sintaxis estándar de Bash.

---

## 3. CONFIGURACIÓN DEL ENTORNO DE PRUEBAS DESDE CERO

Siga estrictamente los siguientes pasos en una ventana de **PowerShell** (o terminal de su preferencia).

### Paso 1: Habilitar la política de ejecución de scripts en Windows PowerShell
Por defecto, Windows restringe la ejecución de scripts locales mediante la política `Restricted`. Para permitir que `npm` y `npx` ejecuten los binarios de Vitest y Playwright sin alterar la seguridad permanente de su sistema operativo, ejecute:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
```
*(Este comando solo tiene vigencia durante la sesión de la terminal actual y no afecta el resto de su equipo).*

### Paso 2: Clonar el repositorio y situarse en la rama de desarrollo
Abra la terminal en el directorio donde desee ubicar el proyecto:

```powershell
git clone https://github.com/Brunoenr02/olivoscan.git
cd olivoscan
git checkout desarrollo
git pull origin desarrollo
```

### Paso 3: Instalar las dependencias del proyecto
Ejecute la instalación limpia de todos los paquetes declarados en [package.json](file:///d:/U/X/ConstruccionII/olivoscan/package.json):

```powershell
npm install
```

### Paso 4: Instalar los navegadores de prueba de Playwright
Para permitir la ejecución de las pruebas funcionales End-to-End con simulación de navegadores Chromium Desktop y dispositivos móviles Android (Pixel 5), descargue los binarios headless:

```powershell
npx playwright install --with-deps chromium
```

### Paso 5: Verificar las Variables de Entorno (`.env.local`)
El repositorio ya incluye un archivo `.env.local` preconfigurado para pruebas locales y aisladas. Puede comprobar su existencia con:

```powershell
Get-Content .env.local
```

El contenido debe ser equivalente a:
```ini
NEXT_PUBLIC_SUPABASE_URL=https://isolated-test.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock-anon-key-test
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock-service-role-test
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=mock-cloud
CLOUDINARY_API_KEY=123456789
CLOUDINARY_API_SECRET=mock-secret
CLOUDINARY_UPLOAD_PRESET=mock-preset
GEMINI_API_KEY=mock-gemini-key
```

> [!IMPORTANT]  
> **Aislamiento Total de Pruebas:**  
> Gracias a los mocks automáticos implementados en [tests/setup.js](file:///d:/U/X/ConstruccionII/olivoscan/tests/setup.js), **NO se requiere ingresar credenciales reales de Supabase, Cloudinary ni Gemini** para ejecutar y aprobar el 100% de las pruebas unitarias, de integración, funcionales y de rendimiento. No incurrirá en ningún gasto ni consumo de cuotas externas.

---

## 4. ARQUITECTURA DE LA SUITE DE PRUEBAS Y AISLAMIENTO (MOCKS)

### 4.1. Estructura de Directorios de Pruebas
```
olivoscan/
├── tests/
│   ├── setup.js                   # Configuración global, mocks DOM, canvas y variables de entorno
│   ├── fixtures/                  # Datos sintéticos compartidos (diagnosticos_mock.js, etc.)
│   ├── unit/                      # 21 archivos de pruebas unitarias (*.test.jsx / *.test.js)
│   ├── integration/               # 21 archivos de pruebas de integración con APIs (*.test.js)
│   ├── e2e/                       # 21 especificaciones Playwright E2E (*.spec.js)
│   └── perf/                      # 21 pruebas de carga, concurrencia y scroll (*.test.js / *.spec.js)
├── evidencias/
│   ├── UC01/ a UC21/              # Resultados .txt, métricas .json, capturas .png y guías UAT .md
│   └── UC12/playwright-report/    # Reporte interactivo HTML de Playwright
├── vitest.config.mjs              # Configuración de Vitest (JSDOM, alias @, setupFiles)
├── playwright.config.mjs          # Configuración de Playwright (Desktop + Pixel 5 Mobile)
└── Matriz_Integral_Casos_Prueba_21_Casos_de_Uso_Actualizada.xlsx
```

### 4.2. Mocks y Emulación de Hardware
En [tests/setup.js](file:///d:/U/X/ConstruccionII/olivoscan/tests/setup.js) se han definido simulaciones de:
* **HTMLCanvasElement y FileReader:** Emula compresión de imágenes foliares a JPEG base64 en memoria sin requerir GPU.
* **window.matchMedia:** Simula cambio reactivo entre modo escritorio y móvil.
* **Supabase Client:** Respuestas mockeadas con RLS y persistencia simulada en memoria.
* **Google Gemini API:** Respuestas diagnósticas sintéticas con porcentajes de certeza (92% - 98%) y recomendaciones agronómicas estructuradas.

---

## 5. GUÍA DE EJECUCIÓN RÁPIDA (COMANDOS GLOBALES)

Si el evaluador desea validar bloques completos de la suite de pruebas de una sola vez, utilice los siguientes comandos:

```mermaid
flowchart LR
    A["npm run test:unit"] --> B["21 Suites Unitarias (95 Tests)"]
    C["npm run test:integration"] --> D["21 Suites Integración (64 Tests)"]
    E["npx vitest run tests/perf"] --> F["20 Suites Concurrencia API"]
    G["npx playwright test tests/e2e"] --> H["21 Flujos E2E (Desktop + Mobile)"]
```

### 5.1. Ejecutar Todas las Pruebas Unitarias
Ejecuta las 21 suites de componentes, validaciones y cálculos matemáticos:
```powershell
npm run test:unit
```
* **Tiempo estimado:** ~4 a 6 segundos.
* **Resultado esperado:** `21 passed (21)`, `95 tests passed (95)`.

### 5.2. Ejecutar Todas las Pruebas de Integración
Ejecuta las 21 suites de integración de controladores API, base de datos y Cloudinary:
```powershell
npm run test:integration
```
* **Tiempo estimado:** ~3 a 5 segundos.
* **Resultado esperado:** `21 passed (21)`, `64 tests passed (64)`.

### 5.3. Ejecutar Pruebas Unitarias e Integración Combinadas
Ejecuta ambas capas consecutivamente:
```powershell
npm test
```

### 5.4. Ejecutar Todas las Pruebas de Rendimiento (Concurrencia)
Evalúa los límites de latencia, estabilidad de memoria heap y procesamiento concurrente:
```powershell
npx vitest run tests/perf
```
* **Tiempo estimado:** ~15 a 20 segundos.
* **Resultado esperado:** `20 passed (20)`, SLA medio < 200ms por operación.

### 5.5. Ejecutar Pruebas Funcionales E2E con Playwright (Headless)
Ejecuta la navegación en los navegadores headless (Desktop Chrome y Mobile Pixel 5):
```powershell
npx playwright test tests/e2e
```
*(Nota: Playwright levantará automáticamente el servidor local de Next.js en el puerto 3000 si no estuviese activo).*

### 5.6. Ejecutar Prueba de Rendimiento de Scroll con 1,000 Registros (Playwright)
```powershell
npx playwright test tests/perf/CP-CU12-04_rendimiento_scroll.spec.js
```

---

## 6. MODOS INTERACTIVOS DE EJECUCIÓN (VISUALES Y DEPURACIÓN)

Para una demostración visual interactiva ante jurados o evaluadores, Playwright y Vitest ofrecen modos con interfaz gráfica:

### 6.1. Modo Interactivo de Playwright (UI Mode con Time-Travel Debugging)
Permite inspeccionar cada clic, navegación, captura de pantalla y árbol DOM en tiempo real:
```powershell
npx playwright test tests/e2e --ui
```

### 6.2. Modo Visible (Headed Mode)
Abre las ventanas de Google Chrome físicamente en el monitor mientras Playwright ejecuta las pruebas:
```powershell
npx playwright test tests/e2e/CP-CU12-03_navegacion_historial.spec.js --headed
```

### 6.3. Ver el Reporte Oficial HTML de Playwright
Abre el servidor local con el reporte visual detallado y capturas de pantalla integradas:
```powershell
npx playwright show-report evidencias/UC12/playwright-report
```

### 6.4. Modo Visual de Vitest (Vitest UI)
Permite observar el paso de pruebas unitarias y de integración en una interfaz web reactiva:
```powershell
npx vitest --ui
```

---

## 7. TABLA MAESTRA DE MAPEO Y COMANDOS POR CASO DE USO (UC-01 A UC-21)

Esta sección permite al evaluador ejecutar **la prueba exacta que desee auditar** con solo copiar y pegar el comando en su terminal de PowerShell.

### Leyenda de Niveles:
* **U:** Prueba Unitaria (`CP-CUxx-01`)
* **I:** Prueba de Integración (`CP-CUxx-02`)
* **E2E:** Prueba Funcional (`CP-CUxx-03`)
* **P:** Prueba de Rendimiento (`CP-CUxx-04`)
* **UAT:** Guía de Aceptación Operacional (`CP-CUxx-05`)

---

### Módulo 1: Autenticación y Gestión de Usuarios (RF-009 / RF-010)

#### UC-01: Registro de Agricultores
* **Requerimiento:** RF-009
* **U:** `npx vitest run tests/unit/CP-CU01-01_validacion_registro.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU01-02_integracion_registro.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU01-03_flujo_registro.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU01-04_rendimiento_registro.test.js`
* **UAT:** Ver guía en [evidencias/UC01/UC01_CP-CU01-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC01/UC01_CP-CU01-05_guia_aceptacion.md)

#### UC-02: Inicio de Sesión / Login
* **Requerimiento:** RF-009
* **U:** `npx vitest run tests/unit/CP-CU02-01_validacion_login.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU02-02_integracion_login.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU02-03_flujo_login.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU02-04_rendimiento_login.test.js`
* **UAT:** Ver guía en [evidencias/UC02/UC02_CP-CU02-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC02/UC02_CP-CU02-05_guia_aceptacion.md)

#### UC-03: Perfil de Usuario y Parcela
* **Requerimiento:** RF-009
* **U:** `npx vitest run tests/unit/CP-CU03-01_validacion_perfil.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU03-02_integracion_perfil.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU03-03_flujo_perfil.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU03-04_rendimiento_perfil.test.js`
* **UAT:** Ver guía en [evidencias/UC03/UC03_CP-CU03-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC03/UC03_CP-CU03-05_guia_aceptacion.md)

#### UC-04: Recuperación de Contraseña
* **Requerimiento:** RF-009
* **U:** `npx vitest run tests/unit/CP-CU04-01_validacion_recuperacion.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU04-02_integracion_recuperacion.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU04-03_flujo_recuperacion.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU04-04_rendimiento_recuperacion.test.js`
* **UAT:** Ver guía en [evidencias/UC04/UC04_CP-CU04-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC04/UC04_CP-CU04-05_guia_aceptacion.md)

---

### Módulo 2: Captura, Compresión y Carga de Imágenes (RF-001)

#### UC-05: Captura y Carga de Fotos de Hojas
* **Requerimiento:** RF-001
* **U:** `npx vitest run tests/unit/CP-CU05-01_validacion_archivo_imagen.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU05-02_integracion_carga_cloudinary.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU05-03_flujo_captura_galeria.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU05-04_rendimiento_carga_simultanea.test.js`
* **UAT:** Ver guía en [evidencias/UC05/UC05_CP-CU05-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC05/UC05_CP-CU05-05_guia_aceptacion.md)

#### UC-06: Preprocesamiento y Compresión en Cliente
* **Requerimiento:** RF-001
* **U:** `npx vitest run tests/unit/CP-CU06-01_compresion_cliente.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU06-02_integracion_compresion_previa.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU06-03_flujo_compresion_previsualizacion.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU06-04_rendimiento_memoria_compresion.test.js`
* **UAT:** Ver guía en [evidencias/UC06/UC06_CP-CU06-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC06/UC06_CP-CU06-05_guia_aceptacion.md)

---

### Módulo 3: Inferencia IA, Detección y Resultados (RF-002)

#### UC-07: Inferencia y Detección de Plagas con IA
* **Requerimiento:** RF-002
* **U:** `npx vitest run tests/unit/CP-CU07-01_validacion_payload_gemini.test.js`
* **I:** `npx vitest run tests/integration/CP-CU07-02_pipeline_inferencia_gemini.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU07-03_flujo_analisis_foliar.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU07-04_concurrencia_inferencias.test.js`
* **UAT:** Ver guía en [evidencias/UC07/UC07_CP-CU07-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC07/UC07_CP-CU07-05_guia_aceptacion.md)

#### UC-08: Visualización de Resultados y Severidad
* **Requerimiento:** RF-002
* **U:** `npx vitest run tests/unit/CP-CU08-01_renderizado_certeza_severidad.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU08-02_integracion_vista_diagnostico.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU08-03_flujo_visualizacion_resultado.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU08-04_rendimiento_render_diagnostico.test.js`
* **UAT:** Ver guía en [evidencias/UC08/UC08_CP-CU08-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC08/UC08_CP-CU08-05_guia_aceptacion.md)

---

### Módulo 4: Retroalimentación y Notas de Campo (RF-003)

#### UC-09: Confirmación y Corrección de Diagnóstico
* **Requerimiento:** RF-003
* **U:** `npx vitest run tests/unit/CP-CU09-01_validacion_feedback.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU09-02_persistencia_feedback.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU09-03_flujo_confirmacion_correccion.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU09-04_rendimiento_registro_feedback.test.js`
* **UAT:** Ver guía en [evidencias/UC09/UC09_CP-CU09-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC09/UC09_CP-CU09-05_guia_aceptacion.md)

#### UC-10: Registro de Notas de Campo
* **Requerimiento:** RF-003
* **U:** `npx vitest run tests/unit/CP-CU10-01_validacion_notas_campo.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU10-02_integracion_notas_diagnostico.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU10-03_flujo_notas_campo.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU10-04_rendimiento_notas_campo.test.js`
* **UAT:** Ver guía en [evidencias/UC10/UC10_CP-CU10-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC10/UC10_CP-CU10-05_guia_aceptacion.md)

---

### Módulo 5: Recomendaciones Agronómicas (RF-004)

#### UC-11: Recomendaciones Agronómicas de Tratamiento
* **Requerimiento:** RF-004
* **U:** `npx vitest run tests/unit/CP-CU11-01_estructuracion_recomendaciones.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU11-02_integracion_recomendaciones.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU11-03_flujo_recomendaciones_tratamiento.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU11-04_rendimiento_generacion_recomendaciones.test.js`
* **UAT:** Ver guía en [evidencias/UC11/UC11_CP-CU11-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC11/UC11_CP-CU11-05_guia_aceptacion.md)

---

### Módulo 6: Historial Fitosanitario y Comparación (RF-005)

#### UC-12: Consultar Historial Fitosanitario
* **Requerimiento:** RF-005
* **U:** `npx vitest run tests/unit/CP-CU12-01_filtrado_reactivo.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU12-02_consulta_supabase.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU12-03_navegacion_historial.spec.js`
* **P:** `npx playwright test tests/perf/CP-CU12-04_rendimiento_scroll.spec.js`
* **UAT:** Ver guía en [evidencias/UC12/UC12_CP-CU12-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC12/UC12_CP-CU12-05_guia_aceptacion.md)

#### UC-13: Comparación Evolutiva de Diagnósticos
* **Requerimiento:** RF-005
* **U:** `npx vitest run tests/unit/CP-CU13-01_validacion_seleccion_comparacion.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU13-02_integracion_comparador_historico.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU13-03_flujo_comparacion_evolutiva.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU13-04_rendimiento_comparador_metricas.test.js`
* **UAT:** Ver guía en [evidencias/UC13/UC13_CP-CU13-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC13/UC13_CP-CU13-05_guia_aceptacion.md)

---

### Módulo 7: Reportes, Compartición y Eliminación (RF-006)

#### UC-14: Exportar Reporte Fitosanitario a PDF
* **Requerimiento:** RF-006
* **U:** `npx vitest run tests/unit/CP-CU14-01_construccion_pdf.test.js`
* **I:** `npx vitest run tests/integration/CP-CU14-02_integracion_pdf.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU14-03_descarga_pdf.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU14-04_rendimiento_pdf.test.js`
* **UAT:** Ver guía en [evidencias/UC14/UC14_CP-CU14-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC14/UC14_CP-CU14-05_guia_aceptacion.md)

#### UC-15: Compartir Diagnóstico con Enlace Público
* **Requerimiento:** RF-006
* **U:** `npx vitest run tests/unit/CP-CU15-01_compartir_enlace.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU15-02_acceso_publico.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU15-03_compartir_diagnostico.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU15-04_rendimiento_compartido.test.js`
* **UAT:** Ver guía en [evidencias/UC15/UC15_CP-CU15-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC15/UC15_CP-CU15-05_guia_aceptacion.md)

#### UC-16: Eliminación de Registros Fitosanitarios
* **Requerimiento:** RF-006
* **U:** `npx vitest run tests/unit/CP-CU16-01_confirmacion_eliminacion.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU16-02_eliminacion_cascada.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU16-03_flujo_eliminacion.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU16-04_rendimiento_eliminacion.test.js`
* **UAT:** Ver guía en [evidencias/UC16/UC16_CP-CU16-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC16/UC16_CP-CU16-05_guia_aceptacion.md)

---

### Módulo 8: Catálogo Fitosanitario y Alertas Estacionales (RF-007)

#### UC-17: Catálogo Fitosanitario de Consulta
* **Requerimiento:** RF-007
* **U:** `npx vitest run tests/unit/CP-CU17-01_busqueda_filtrado_catalogo.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU17-02_consulta_catalogo_supabase.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU17-03_flujo_catalogo_fitosanitario.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU17-04_rendimiento_consulta_catalogo.test.js`
* **UAT:** Ver guía en [evidencias/UC17/UC17_CP-CU17-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC17/UC17_CP-CU17-05_guia_aceptacion.md)

#### UC-18: Alertas Estacionales Fitosanitarias
* **Requerimiento:** RF-007
* **U:** `npx vitest run tests/unit/CP-CU18-01_reglas_alertas.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU18-02_integracion_alertas.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU18-03_visualizacion_alertas.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU18-04_rendimiento_alertas.test.js`
* **UAT:** Ver guía en [evidencias/UC18/UC18_CP-CU18-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC18/UC18_CP-CU18-05_guia_aceptacion.md)

---

### Módulo 9: Métricas del Dashboard y Notificaciones (RF-008)

#### UC-19: Visualización de Métricas y Estadísticas en Dashboard
* **Requerimiento:** RF-008
* **U:** `npx vitest run tests/unit/CP-CU19-01_calculo_metricas_dashboard.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU19-02_integracion_metricas_dashboard.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU19-03_visualizacion_dashboard.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU19-04_rendimiento_dashboard.test.js`
* **UAT:** Ver guía en [evidencias/UC19/UC19_CP-CU19-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC19/UC19_CP-CU19-05_guia_aceptacion.md)

#### UC-20: Gestión de Notificaciones del Sistema
* **Requerimiento:** RF-008 / RF-007
* **U:** `npx vitest run tests/unit/CP-CU20-01_validacion_notificaciones.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU20-02_persistencia_notificaciones.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU20-03_flujo_gestion_notificaciones.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU20-04_rendimiento_notificaciones.test.js`
* **UAT:** Ver guía en [evidencias/UC20/UC20_CP-CU20-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC20/UC20_CP-CU20-05_guia_aceptacion.md)

---

### Módulo 10: Mantenimiento del Catálogo Fitosanitario (Admin) (RF-007)

#### UC-21: Alta y Modificación de Plagas por Administrador
* **Requerimiento:** RF-007
* **U:** `npx vitest run tests/unit/CP-CU21-01_validacion_formulario_nueva_plaga.test.jsx`
* **I:** `npx vitest run tests/integration/CP-CU21-02_autorizacion_admin_insercion_plaga.test.js`
* **E2E:** `npx playwright test tests/e2e/CP-CU21-03_flujo_alta_plaga_catalogo.spec.js`
* **P:** `npx vitest run tests/perf/CP-CU21-04_rendimiento_insercion_plagas.test.js`
* **UAT:** Ver guía en [evidencias/UC21/UC21_CP-CU21-05_guia_aceptacion.md](file:///d:/U/X/ConstruccionII/olivoscan/evidencias/UC21/UC21_CP-CU21-05_guia_aceptacion.md)

---

## 8. PROTOCOLO DE PRUEBAS DE ACEPTACIÓN DE USUARIO (UAT EN CAMPO)

Las pruebas de aceptación operacional (`CP-CUxx-05`) han sido diseñadas para ser evaluadas directamente por agricultores olivícolas y técnicos fitosanitarios en parcelas reales de la cuenca de Tacna (La Yarada-Los Palos, Magollo, Calana, Pocollay).

### Estructura de las Guías de Aceptación:
En cada carpeta [evidencias/UCxx/](file:///d:/U/X/ConstruccionII/olivoscan/evidencias) se encuentra el documento `UCxx_CP-CUxx-05_guia_aceptacion.md`, el cual contiene 7 secciones estandarizadas:
1. **Información General:** Identificador, Requerimiento Funcional, Actor Evaluador y Entorno.
2. **Objetivo de la Evaluación:** Meta de usabilidad u operación agronómica.
3. **Precondiciones:** Dispositivo móvil, iluminación, conectividad 4G/Wi-Fi y sesión activa.
4. **Datos de Entrada y Preparación:** Hojas con síntomas reales, parámetros y URLs.
5. **Procedimiento Paso a Paso:** Tabla detallada de acciones del agricultor, resultados esperados y qué observar.
6. **Evidencias Requeridas:** Fotografías de campo y capturas del dispositivo móvil.
7. **Formato de Registro de Conformidad:** Acta de firma, fecha, observaciones y dictamen (**Aprobado**).

---

## 9. AUDITORÍA DE EVIDENCIAS Y MATRIZ DE PRUEBAS EXCEL

### 9.1. Matriz Integral de Casos de Prueba (Excel)
El archivo oficial de trazabilidad es [Matriz_Integral_Casos_Prueba_21_Casos_de_Uso_Actualizada.xlsx](file:///d:/U/X/ConstruccionII/olivoscan/Matriz_Integral_Casos_Prueba_21_Casos_de_Uso_Actualizada.xlsx).
* **Total de Filas Auditadas:** 105 Casos de Prueba.
* **Columna K (Estado de la Prueba):** 100% de los registros se encuentran marcados como **`Aprobada`**.
* **Columna L (Fecha de Ejecución):** `17/11/2026`.
* **Columna M (Observaciones / Evidencias):** Contiene la ruta exacta al archivo de script ejecutado y a la carpeta de evidencia generada.

### 9.2. Estructura de Archivos por Carpeta de Evidencia
Al ingresar a cualquier carpeta `evidencias/UCxx/`, el auditor encontrará:
* `UCxx_CP-CUxx-01_resultado.txt`: Log verbatim de ejecución de la prueba unitaria con tiempo y assertions.
* `UCxx_CP-CUxx-02_resultado.txt`: Log verbatim de integración con respuestas HTTP mockeadas.
* `UCxx_CP-CUxx-03_resultado.txt`: Log verbatim de Playwright con pasos de navegación E2E.
* `UCxx_CP-CUxx-04_resultado.txt`: Log verbatim con cálculo de percentiles, latencia media y desvío estándar.
* `UCxx_CP-CUxx-04_rendimiento.json`: Archivo JSON estructurado con las métricas cuantitativas (`latenciaMediaMs`, `totalSolicitudes`, `tasaExito`, `slaCumplido`).
* `UCxx_CP-CUxx-05_guia_aceptacion.md`: Guía metodológica completa de la prueba UAT.
* Capturas visuales `.png`: Pantallazos de interfaces Desktop (1920x1080) y Mobile (393x851).

---

## 10. SOLUCIÓN DE PROBLEMAS FRECUENTES (TROUBLESHOOTING)

### Problema 1: `PSSecurityException: La ejecución de scripts está deshabilitada en este sistema`
* **Causa:** Política de seguridad restrictiva de PowerShell por defecto en Windows.
* **Solución:** Ejecute en la misma consola:
  ```powershell
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
  ```

### Problema 2: `Executable doesn't exist at C:\Users\...\ms-playwright\...`
* **Causa:** No se han descargado los binarios de Chromium de Playwright en la máquina local.
* **Solución:** Ejecute:
  ```powershell
  npx playwright install --with-deps chromium
  ```

### Problema 3: `Port 3000 is already in use`
* **Causa:** Existe una instancia previa de Next.js (`npm run dev`) corriendo en segundo plano.
* **Solución:** En PowerShell, cierre los procesos de node que ocupen el puerto:
  ```powershell
  Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
  ```

### Problema 4: Error al intentar compilar fuentes de Google Fonts en entornos sin conexión
* **Causa:** Durante `npm run build` o sandboxes sin internet, Next.js intenta descargar `next/font/google`.
* **Solución:** Las pruebas unitarias, de integración y de rendimiento usan `JSDOM` y mocks que no requieren conexión a internet. Para levantar la aplicación en producción con `npm run build`, asegúrese de contar con acceso a internet o ejecute las pruebas directamente con `npm test`.

### Problema 5: Restablecer caché de pruebas
Si necesita forzar una ejecución limpia sin caché de Vitest:
```powershell
npx vitest run --no-cache
```

---

## 11. CHECKLIST DE EVALUACIÓN RÁPIDA EN 5 MINUTOS

Para un jurado o evaluador externo con tiempo limitado que desee validar la robustez técnica del proyecto:

1. [ ] **Verificar Dependencias:**
   ```powershell
   node -v    # Debe ser v18+ o v20+
   npm -v     # Debe ser v9+ o v10+
   ```
2. [ ] **Ejecutar Pruebas Unitarias Rápidas:**
   ```powershell
   npm run test:unit
   ```
   *Debe arrojar 21 suites y 95 pruebas en VERDE.*
3. [ ] **Ejecutar Pruebas de Integración:**
   ```powershell
   npm run test:integration
   ```
   *Debe arrojar 21 suites y 64 pruebas en VERDE.*
4. [ ] **Ejecutar Prueba de Rendimiento:**
   ```powershell
   npx vitest run tests/perf/CP-CU12-04*
   ```
   *Debe confirmar latencia inferior a 500ms y tasa de éxito del 100%.*
5. [ ] **Auditar el Excel:**
   Abrir [Matriz_Integral_Casos_Prueba_21_Casos_de_Uso_Actualizada.xlsx](file:///d:/U/X/ConstruccionII/olivoscan/Matriz_Integral_Casos_Prueba_21_Casos_de_Uso_Actualizada.xlsx) y verificar los 105 casos aprobados con sus observaciones y rutas trazables.

---
*Documento elaborado y verificado por el Equipo de Calidad y Construcción de Software II — OlivoScan 2026.*

