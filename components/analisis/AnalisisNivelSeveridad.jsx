import { AlertTriangle, CircleCheck, CircleHelp, ShieldAlert } from 'lucide-react'

const CONFIGURACION = {
  leve: { etiqueta: 'Afectación visual leve', clases: 'bg-yellow-50 text-yellow-800 border-yellow-200', Icono: AlertTriangle },
  moderado: { etiqueta: 'Afectación visual moderada', clases: 'bg-orange-50 text-orange-800 border-orange-200', Icono: ShieldAlert },
  grave: { etiqueta: 'Posible afectación grave', clases: 'bg-red-50 text-red-800 border-red-200', Icono: ShieldAlert },
  no_aplica: { etiqueta: 'Severidad no aplicable', clases: 'bg-green-50 text-green-800 border-green-200', Icono: CircleCheck },
  no_evaluable: { etiqueta: 'Severidad no evaluable', clases: 'bg-slate-50 text-slate-700 border-slate-200', Icono: CircleHelp },
}

export default function AnalisisNivelSeveridad({ severidad = 'no_evaluable' }) {
  const config = CONFIGURACION[severidad] || CONFIGURACION.no_evaluable
  const Icono = config.Icono
  return (
    <div className={`rounded-xl border px-4 py-3 flex items-center gap-3 ${config.clases}`}>
      <Icono className="w-5 h-5 flex-shrink-0" />
      <div>
        <p className="text-sm font-bold">{config.etiqueta}</p>
        <p className="text-[11px] mt-0.5">Estimación ordinal basada solo en lo visible; no es una medición de campo.</p>
      </div>
    </div>
  )
}
