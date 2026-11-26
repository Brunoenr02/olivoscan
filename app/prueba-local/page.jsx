import { notFound } from 'next/navigation'
import PruebaLocalCliente from './PruebaLocalCliente'

export default function PruebaLocalPage() {
  if (process.env.NODE_ENV === 'production' || process.env.ENABLE_LOCAL_GEMINI_TEST !== 'true') {
    notFound()
  }

  return <PruebaLocalCliente />
}
