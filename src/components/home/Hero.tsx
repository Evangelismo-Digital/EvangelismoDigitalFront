import { ArrowRight, MapPin } from 'lucide-react'
import Image from 'next/image'
import { SectionLink } from '@/components/home/SectionLink'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="border-b bg-card">
      <div className="mx-auto grid grid-cols-1 max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <p className="text-sm font-semibold tracking-wide text-brand uppercase">Razão & Fé</p>
          <h1 id="hero-title" className="mt-3 text-4xl font-bold tracking-tight text-primary sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
            Respostas honestas para as grandes perguntas da vida
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Artigos curtos e acolhedores sobre Deus, a fé e o sentido da vida, e uma equipe pronta para conversar com você e ajudar a
            encontrar uma igreja perto de casa.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <SectionLink section="artigos" className={cn(buttonVariants({ size: 'lg' }))}>
              Ler os artigos
              <ArrowRight aria-hidden="true" />
            </SectionLink>
            <SectionLink section="encontre-uma-igreja" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}>
              <MapPin aria-hidden="true" />
              Encontre uma igreja
            </SectionLink>
          </div>
        </div>
        <div className="relative">
          <Image
            src="/default-article-image.webp"
            alt="Pessoa lendo a Bíblia"
            width={902}
            height={600}
            priority
            sizes="(min-width: 1024px) 480px, 100vw"
            className="aspect-[16/9] w-full rounded-2xl object-cover shadow-raised lg:aspect-[3/2]"
          />
        </div>
      </div>
    </section>
  )
}
