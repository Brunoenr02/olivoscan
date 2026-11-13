// ============================================================
// NOMBRE OBJETO: lib/pdf.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-06 (Exportación y compartición de reportes)
// CASO DE USO: UC-14 (Exportar reporte a PDF)
// DESCRIPCION: Módulo de utilidad para la creación, diseño y descarga de
//              reportes de diagnóstico en formato PDF usando jsPDF.
// ============================================================

import { jsPDF } from 'jspdf'

// Constantes de dimensiones y formatos de página A4 (P4: Evita los números mágicos)
const ANCHO_PAGINA_MM = 210
const ALTO_PAGINA_MM = 297
const ALTO_CABECERA_MM = 30
const MARGEN_IZQUIERDO_MM = 15
const MARGEN_DERECHO_MM = 195
const ANCHO_UTIL_MM = 180
const TAMANO_IMAGEN_MM = 70
const LIMITE_ALTURA_PAGINA_MM = 280
const LONGITUD_ID_CORTO = 8
const CALIDAD_COMPRESION_CANVAS = 0.85

// Paleta de colores del proyecto OlivoScan
const COLOR_PRIMARIO = [63, 98, 18] // olive-800 (#3f6212)
const COLOR_TEXTO = [30, 41, 29] // olive-950 (#1e291d)
const COLOR_SECUNDARIO = [101, 138, 93] // olive-600
const COLOR_NEUTRO_LIGHT = [244, 246, 243] // olive-50/30

// Paleta de colores asociada al nivel de severidad
const COLORES_SEVERIDAD = {
  leve: [34, 197, 94], // verde (#22c55e)
  moderado: [234, 179, 8], // amarillo/naranja (#eab308)
  grave: [239, 68, 68] // rojo (#ef4444)
}

/**
 * Convierte una URL de imagen a cadena Base64 utilizando un canvas en memoria.
 * @param {string} urlImagen - URL absoluta o relativa de la imagen.
 * @returns {Promise<string>} Cadena Base64 de la imagen en formato JPEG.
 */
async function convertirImagenABase64(urlImagen) {
  return new Promise((resolve, reject) => {
    if (urlImagen.startsWith('data:')) {
      resolve(urlImagen)
      return
    }

    const imagen = new Image()
    imagen.crossOrigin = 'anonymous'

    imagen.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = imagen.width
        canvas.height = imagen.height
        const contexto = canvas.getContext('2d')
        contexto.drawImage(imagen, 0, 0)
        
        const base64 = canvas.toDataURL('image/jpeg', CALIDAD_COMPRESION_CANVAS)
        resolve(base64)
      } catch {
        reject(new Error('Fallo al renderizar la imagen en canvas.'))
      }
    }

    imagen.onerror = () => {
      reject(new Error('No se pudo cargar la imagen del servidor.'))
    }

    imagen.src = urlImagen
  })
}

/**
 * Genera un archivo PDF estructurado de diagnóstico foliar y gestiona su descarga.
 *
 * @param {Object} analisis - Objeto completo del análisis registrado.
 * @param {string} [nombreAgricultor='Agricultor'] - Nombre del titular evaluado.
 * @returns {Promise<boolean>} Indica si el documento se generó con éxito.
 * @throws {Error} Si el objeto de análisis es inválido o ocurre un error en el renderizado.
 */
export async function generarPDF(analisis, nombreAgricultor = 'Agricultor') {
  if (!analisis || typeof analisis !== 'object') {
    throw new Error('No se pudo generar el reporte en PDF.')
  }

  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    // Cabecera superior institucional
    doc.setFillColor(COLOR_PRIMARIO[0], COLOR_PRIMARIO[1], COLOR_PRIMARIO[2])
    doc.rect(0, 0, ANCHO_PAGINA_MM, ALTO_CABECERA_MM, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(22)
    doc.setTextColor(255, 255, 255)
    doc.text('OlivoScan', MARGEN_IZQUIERDO_MM, 18)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.text('Reporte Técnico de Diagnóstico Foliar', MARGEN_IZQUIERDO_MM, 25)

    const fechaReporte = new Date(analisis.creado_en || new Date()).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
    doc.setFontSize(9)
    doc.text(fechaReporte, 140, 20)

    // Sección de metadatos del agricultor y la muestra
    let yPos = 42
    doc.setTextColor(COLOR_TEXTO[0], COLOR_TEXTO[1], COLOR_TEXTO[2])
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.text('Datos de la Evaluación', MARGEN_IZQUIERDO_MM, yPos)
    
    yPos += 5
    doc.setDrawColor(210, 220, 205)
    doc.line(MARGEN_IZQUIERDO_MM, yPos, MARGEN_DERECHO_MM, yPos)

    yPos += 7
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    doc.text('Propietario / Técnico:', MARGEN_IZQUIERDO_MM, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(nombreAgricultor, 52, yPos)

    doc.setFont('helvetica', 'bold')
    doc.text('ID del Análisis:', 115, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(analisis.id || 'N/A', 142, yPos)

    yPos += 6
    doc.setFont('helvetica', 'bold')
    doc.text('Modelo de IA:', MARGEN_IZQUIERDO_MM, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(analisis.modelo_version || 'mock-v1', 40, yPos)

    doc.setFont('helvetica', 'bold')
    doc.text('Fecha Captura:', 115, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(fechaReporte, 142, yPos)

    yPos += 12

    // Cuadrícula: Imagen izquierda y diagnóstico derecho
    const xImg = MARGEN_IZQUIERDO_MM
    const xInfo = 95

    try {
      const base64Img = await convertirImagenABase64(analisis.imagen_url)
      doc.addImage(base64Img, 'JPEG', xImg, yPos, TAMANO_IMAGEN_MM, TAMANO_IMAGEN_MM)
      doc.setDrawColor(COLOR_SECUNDARIO[0], COLOR_SECUNDARIO[1], COLOR_SECUNDARIO[2])
      doc.rect(xImg, yPos, TAMANO_IMAGEN_MM, TAMANO_IMAGEN_MM, 'S')
    } catch {
      doc.setFillColor(245, 245, 245)
      doc.rect(xImg, yPos, TAMANO_IMAGEN_MM, TAMANO_IMAGEN_MM, 'F')
      doc.setDrawColor(220, 220, 220)
      doc.rect(xImg, yPos, TAMANO_IMAGEN_MM, TAMANO_IMAGEN_MM, 'S')
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(8.5)
      doc.setTextColor(150, 150, 150)
      doc.text('[Imagen no disponible offline]', xImg + 12, yPos + 35)
    }

    doc.setTextColor(COLOR_TEXTO[0], COLOR_TEXTO[1], COLOR_TEXTO[2])
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text('Diagnóstico Detectado:', xInfo, yPos + 6)
    
    doc.setFontSize(16)
    doc.setTextColor(COLOR_PRIMARIO[0], COLOR_PRIMARIO[1], COLOR_PRIMARIO[2])
    const plagaNombre = analisis.plaga_corregida || analisis.plaga_detectada || 'No especificada'
    doc.text(plagaNombre, xInfo, yPos + 13)

    if (analisis.plaga_corregida) {
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(8.5)
      doc.setTextColor(100, 100, 100)
      doc.text(`* Corregido por agricultor (Original: ${analisis.plaga_detectada})`, xInfo, yPos + 18)
    }

    doc.setTextColor(COLOR_TEXTO[0], COLOR_TEXTO[1], COLOR_TEXTO[2])
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('Confianza del Diagnóstico:', xInfo, yPos + 26)
    doc.setFont('helvetica', 'normal')
    doc.text(`${Number(analisis.confianza || 0).toFixed(1)}%`, xInfo + 46, yPos + 26)

    doc.setFont('helvetica', 'bold')
    doc.text('Nivel de Severidad:', xInfo, yPos + 33)
    
    const severidad = analisis.severidad || 'leve'
    const rgbSev = COLORES_SEVERIDAD[severidad] || [128, 128, 128]
    doc.setFillColor(rgbSev[0], rgbSev[1], rgbSev[2])
    doc.rect(xInfo + 34, yPos + 29, 24, 5.5, 'F')
    doc.setFontSize(8.5)
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    const offsetTextoBadge = severidad === 'leve' ? 8.5 : (severidad === 'grave' ? 7.5 : 5)
    doc.text(severidad.toUpperCase(), xInfo + 34 + offsetTextoBadge, yPos + 33)

    doc.setTextColor(COLOR_TEXTO[0], COLOR_TEXTO[1], COLOR_TEXTO[2])
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('Descripción de la Afección:', xInfo, yPos + 44)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    
    const descripcion = analisis.descripcion || 'No se brindan observaciones especificas en este analisis.'
    const lineasDesc = doc.splitTextToSize(descripcion, 100)
    doc.text(lineasDesc, xInfo, yPos + 49)

    yPos += TAMANO_IMAGEN_MM + 8

    // Caja de notas de campo
    if (analisis.notas) {
      doc.setFillColor(COLOR_NEUTRO_LIGHT[0], COLOR_NEUTRO_LIGHT[1], COLOR_NEUTRO_LIGHT[2])
      doc.rect(MARGEN_IZQUIERDO_MM, yPos, ANCHO_UTIL_MM, 20, 'F')
      doc.setDrawColor(210, 220, 205)
      doc.rect(MARGEN_IZQUIERDO_MM, yPos, ANCHO_UTIL_MM, 20, 'S')

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(COLOR_PRIMARIO[0], COLOR_PRIMARIO[1], COLOR_PRIMARIO[2])
      doc.text('Notas de Campo:', 18, yPos + 6)
      doc.setFont('helvetica', 'italic')
      doc.setTextColor(COLOR_TEXTO[0], COLOR_TEXTO[1], COLOR_TEXTO[2])
      
      const lineasNotas = doc.splitTextToSize(analisis.notas, 172)
      doc.text(lineasNotas, 18, yPos + 12)

      yPos += 26
    }

    // Sección de Recomendaciones Fitosanitarias
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(COLOR_PRIMARIO[0], COLOR_PRIMARIO[1], COLOR_PRIMARIO[2])
    doc.text('Recomendaciones de Tratamiento Generadas por IA', MARGEN_IZQUIERDO_MM, yPos)
    
    yPos += 4
    doc.setDrawColor(COLOR_PRIMARIO[0], COLOR_PRIMARIO[1], COLOR_PRIMARIO[2])
    doc.line(MARGEN_IZQUIERDO_MM, yPos, MARGEN_DERECHO_MM, yPos)

    yPos += 7
    doc.setFontSize(9)
    doc.setTextColor(COLOR_TEXTO[0], COLOR_TEXTO[1], COLOR_TEXTO[2])

    const recomendacion = analisis.recomendacion || 'Realice inspecciones periodicas de sus olivos. Consulte fichas tecnicas si la severidad es moderada.'
    const lineasRecomendacion = doc.splitTextToSize(recomendacion, ANCHO_UTIL_MM)
    
    for (let i = 0; i < lineasRecomendacion.length; i++) {
      if (yPos > LIMITE_ALTURA_PAGINA_MM) {
        doc.addPage()
        doc.setFillColor(COLOR_PRIMARIO[0], COLOR_PRIMARIO[1], COLOR_PRIMARIO[2])
        doc.rect(0, 0, ANCHO_PAGINA_MM, 15, 'F')
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(11)
        doc.setTextColor(255, 255, 255)
        doc.text('OlivoScan — Continuación Recomendaciones', MARGEN_IZQUIERDO_MM, 10)
        
        yPos = 25
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9)
        doc.setTextColor(COLOR_TEXTO[0], COLOR_TEXTO[1], COLOR_TEXTO[2])
      }
      doc.text(lineasRecomendacion[i], MARGEN_IZQUIERDO_MM, yPos)
      yPos += 5.5
    }

    // Pie de página con numeración
    const totalPaginas = doc.getNumberOfPages()
    for (let j = 1; j <= totalPaginas; j++) {
      doc.setPage(j)
      doc.setDrawColor(230, 230, 230)
      doc.line(MARGEN_IZQUIERDO_MM, 287, MARGEN_DERECHO_MM, 287)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(140, 140, 140)
      doc.text(
        'OlivoScan - Detección temprana de plagas. Este reporte es meramente informativo y de soporte para la toma de decisiones agrónomas.',
        MARGEN_IZQUIERDO_MM,
        291
      )
      doc.text(`Página ${j} de ${totalPaginas}`, 180, 291)
    }

    const idCorto = analisis.id ? analisis.id.substring(0, LONGITUD_ID_CORTO) : 'analisis'
    const nombreArchivo = `olivoscan-reporte-${idCorto}.pdf`
    doc.save(nombreArchivo)
    
    return true
  } catch {
    throw new Error('No se pudo generar el reporte en PDF.')
  }
}
