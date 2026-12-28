import { ArrowRight, MapPin } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { PendingIcon } from '@/components/navigation/NavigationProgress'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="isolate bg-[#fdfaf4]">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 md:grid-cols-2 lg:gap-6 lg:py-16">
        <div>
          <p className="flex items-center gap-3 text-xs font-bold tracking-[0.16em] text-brand uppercase">
            <span aria-hidden="true" className="h-px w-9 bg-brand" />
            Apologética cristã
          </p>
          <h1 id="hero-title" className="mt-5 font-editorial text-[clamp(2.5rem,5.1vw,4.25rem)] leading-[1.08] font-medium tracking-[-0.045em] text-navy-deep">
            Respostas para as grandes <em className="text-brand">questões da fé</em>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
            Explore a fé cristã com artigos e recursos selecionados pela nossa equipe. Encontre uma igreja perto de você.
          </p>
          <div className="mt-7 flex flex-col flex-wrap gap-3 sm:flex-row md:flex-col lg:flex-row">
            <Link href="/artigos" className={cn(buttonVariants({ size: 'lg' }))}>
              Ler os artigos
              <PendingIcon href="/artigos">
                <ArrowRight aria-hidden="true" />
              </PendingIcon>
            </Link>
            <Link href="/encontre-uma-igreja" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}>
              <PendingIcon href="/encontre-uma-igreja">
                <MapPin aria-hidden="true" />
              </PendingIcon>
              Encontre uma igreja
            </Link>
          </div>
        </div>
        <Image
          src="/fe-e-razao.webp"
          alt="Bíblia aberta com uma cruz no alto do monte, ruínas antigas e órbitas celestes"
          width={1402}
          height={1122}
          preload
          fetchPriority="high"
          sizes="(min-width: 1152px) 540px, (min-width: 768px) 48vw, (min-width: 540px) 500px, 100vw"
          className="mx-auto h-auto w-full max-w-[500px] mix-blend-multiply md:max-w-none"
        />
      </div>
    </section>
  )
}
