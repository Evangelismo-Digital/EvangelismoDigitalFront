import type { Metadata } from 'next'
import { NotFoundView } from '@/components/layout/NotFoundView'

export const metadata: Metadata = {
  title: { absolute: 'Página não encontrada | ApologetIA' },
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return <NotFoundView message="O endereço que você abriu não existe ou foi movido." />
}
