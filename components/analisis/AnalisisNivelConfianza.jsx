import { AlertTriangle, CheckCircle2, HelpCircle, Search } from 'lucide-react'

const PRESENTACION = {
  sano: {
    etiqueta: 'Sin signos visibles',
    descripcion: 'La imagen no muestra signos visibles de afectación. Mantenga el monitoreo; no equivale a una certificación sanitaria.',
    clases: 'bg-green-50 text-green-800 border-green-200',
    Icono: CheckCircle2,
  },
  sospecha: {
    etiqueta: 'Hipótesis orientativa',
    descripcion: 'Existe una posible afección que debe contrastarse con las evidencias, limitaciones y revisión agronómica.',
    clases: 'bg-amber-50 text-amber-900 border-amber-200',
    Icono: Search,
  },
  no_concluyente: {
    etiqueta: 'No concluyente',
    descripcion: 'La fotografía no aporta evidencia visual suficiente. Tome otra imagen nítida antes de decidir un manejo.',
    clases: 'bg-slate-50 text-slate-800 border-slate-200',
    Icono: HelpCircle,
  },
  no_olivo: {
    etiqueta: 'Muestra no compatible',
    descripcion: 'La imagen no parece corresponder a un órgano de olivo evaluable.',
    clases: 'bg-red-50 text-red-800 border-red-200',
    Icono: AlertTriangle,
  },
}

export default function AnalisisNivelConfianza({ estado = 'no_concluyente' }) {
  const presentacion = PRESENTACION[estado] || PRESENTACION.no_concluyente
  const Icono = presentacion.Icono
  return (
    <div className={`rounded-xl border p-4 ${presentacion.clases}`}>
      <div className="flex items-start gap-3">
        <Icono className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm font-bold">{presentacion.etiqueta}</p>
          <p className="text-xs mt-1 leading-relaxed opacity-90">{presentacion.descripcion}</p>
        </div>
      </div>
    </div>
  )
}
