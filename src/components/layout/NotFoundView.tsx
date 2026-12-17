import { ArrowLeft, FileQuestion } from 'lucide-react'
import Link from 'next/link'
import { PendingIcon } from '@/components/navigation/NavigationProgress'
import { buttonVariants } from '@/components/ui/button'

/** "Página não encontrada", with ways back to the content. */
export function NotFoundView({ message }: { message: string }) {
  return (
    <section aria-labelledby="not-found-title" className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:py-32">
      <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary" aria-hidden="true">
        <FileQuestion className="size-7" />
      </span>
      <p className="mt-6 text-sm font-semibold tracking-wide text-brand uppercase">Erro 404</p>
      <h1 id="not-found-title" className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl">
        Página não encontrada
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">{message}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/artigos" className={buttonVariants({ size: 'lg' })}>
          <PendingIcon href="/artigos">
            <ArrowLeft aria-hidden="true" />
          </PendingIcon>
          Ver os artigos
        </Link>
        <Link href="/" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          Ir para o início
          <PendingIcon href="/" />
        </Link>
      </div>
    </section>
  )
}
