// ============================================================
// NOMBRE OBJETO: app/layout.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-09, RF-10
// CASO DE USO: UC-01 (Registrar Cuenta), UC-02 (Iniciar Sesión), UC-03 (Actualizar Perfil), UC-20 (Gestionar notificaciones)
// DESCRIPCION: Componente de diseño raíz que envuelve todas las páginas.
//              Provee el contexto de autenticación e integra la barra de
//              navegación global.
// ============================================================

import { Roboto } from 'next/font/google'
import { AuthProvider } from '@/hooks/useAuth'
import Navbar from '@/components/ui/Navbar'
import './globals.css'

// Cargar fuente Roboto desde Google Fonts
const fuenteRoboto = Roboto({
  weight: ['300', '400', '500', '700', '900'],
  subsets: ['latin'],
  variable: '--font-roboto',
  display: 'swap',
})

// Metadatos SEO generales para la aplicacion OlivoScan
export const metadata = {
  title: 'OlivoScan — Deteccion Temprana de Plagas en el Olivo',
  description: 'Detecta plagas en el cultivo de olivos mediante vision por computadora e inteligencia artificial. Recibe diagnosticos inmediatos y tratamientos fitosanitarios.',
  keywords: ['olivo', 'agricultura', 'plagas', 'inteligencia artificial', 'fitosanitario', 'deteccion de plagas'],
}

/**
 * Componente raíz de maquetación general con proveedores y fuentes.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Páginas descendientes.
 */
export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${fuenteRoboto.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-olive-50 text-olive-900 font-sans">
        <AuthProvider>
          {/* Barra de navegacion superior */}
          <Navbar />
          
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


