// ============================================================
// ARCHIVO: app/layout.jsx
// MODULO: Layout Principal
// DESCRIPCION: Componente de diseno raiz que envuelve todas las
//              paginas. Provee el contexto de autenticacion
//              e integra la barra de navegacion global.
// SPRINT: 1
// RF: RF-009, RF-010
// ============================================================

import { AuthProvider } from '@/hooks/useAuth'
import ClsNavbar from '@/components/ui/Navbar'
import './globals.css'

// Metadatos SEO generales para la aplicacion OlivoScan
export const metadata = {
  title: 'OlivoScan — Deteccion Temprana de Plagas en el Olivo',
  description: 'Análisis visual orientativo de olivos mediante inteligencia artificial multimodal y evidencia fitosanitaria trazable.',
  keywords: ['olivo', 'agricultura', 'plagas', 'inteligencia artificial', 'fitosanitario', 'deteccion de plagas'],
}

function ClsRootLayout({ children }) {
  return (
    <html
      lang="es"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-olive-50 text-olive-900 font-sans">
        <AuthProvider>
          {/* Barra de navegacion superior */}
          <ClsNavbar />
          
          {/* Contenido principal de la pagina */}
          <main className="flex-grow">
            {children}
          </main>
          
          {/* Pie de pagina general */}
          <footer className="w-full py-6 bg-white border-t border-olive-100 text-center text-sm text-olive-600">
            <p>&copy; {new Date().getFullYear()} OlivoScan. Todos los derechos reservados.</p>
          </footer>
        </AuthProvider>
      </body>
    </html>
  )
}

export default ClsRootLayout
