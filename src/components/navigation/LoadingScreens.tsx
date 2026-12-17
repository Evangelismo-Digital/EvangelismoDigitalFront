import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

/**
 * Loading screens: placeholders in the shape of the page on its way, shown by NavigationProgress over the content
 * when a page takes a while. Hidden from assistive tech; NavigationProgress announces "Carregando página…" meanwhile.
 */
function LoadingScreen({ name, className, children }: { name: string; className: string; children: ReactNode }) {
  return (
    <div data-loading-screen={name} aria-hidden="true" className={cn('mx-auto px-4 pt-8 pb-16 sm:px-6 sm:pt-12', className)}>
      {children}
    </div>
  )
}

/** Breadcrumb, eyebrow, a two-line title and the lead paragraph. */
function PageHeading({ breadcrumb = true }: { breadcrumb?: boolean }) {
  return (
    <div className="max-w-3xl">
      {breadcrumb && <Skeleton className="mb-6 h-5 w-40" />}
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-4 h-10 w-full sm:h-12" />
      <Skeleton className="mt-3 h-10 w-3/4 sm:h-12" />
      <Skeleton className="mt-6 h-5 w-full" />
      <Skeleton className="mt-3 h-5 w-5/6" />
    </div>
  )
}

function TextLines({ lines }: { lines: number }) {
  return (
    <div data-skeleton-lines className="space-y-3">
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={cn('h-4', index === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}

function CardSkeleton() {
  return (
    <div data-skeleton-card className="overflow-hidden rounded-xl border bg-card shadow-card">
      <Skeleton className="aspect-[16/10] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
        <TextLines lines={4} />
      </div>
    </div>
  )
}

/** Home: the hero, its text beside its picture from lg. */
function HomeLoadingScreen() {
  return (
    <LoadingScreen name="home" className="grid max-w-6xl grid-cols-1 items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div>
        <PageHeading breadcrumb={false} />
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Skeleton className="h-11 w-full rounded-lg sm:w-44" />
          <Skeleton className="h-11 w-full rounded-lg sm:w-52" />
        </div>
      </div>
      <Skeleton className="aspect-[16/9] rounded-2xl lg:aspect-[3/2]" />
    </LoadingScreen>
  )
}

/** /artigos: heading and the grid of cards. */
function ArticlesLoadingScreen() {
  return (
    <LoadingScreen name="artigos" className="max-w-6xl">
      <PageHeading />
      <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </LoadingScreen>
  )
}

/** An article: heading, byline, the "Em resumo" box, the picture and the first paragraphs. */
function ArticleLoadingScreen() {
  return (
    <LoadingScreen name="artigo" className="max-w-3xl">
      <PageHeading />
      <Skeleton className="mt-6 h-4 w-64" />
      <Skeleton className="mt-8 h-28 rounded-xl" />
      <Skeleton className="mt-8 aspect-[3/2] rounded-2xl" />
      <div className="mt-10">
        <TextLines lines={6} />
      </div>
    </LoadingScreen>
  )
}

/** /encontre-uma-igreja: heading, then the search form beside its illustration from lg. */
function FindChurchLoadingScreen() {
  return (
    <LoadingScreen name="encontre-uma-igreja" className="max-w-6xl">
      <PageHeading />
      <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-5 rounded-xl border bg-card p-6 shadow-card">
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-11 w-40 rounded-lg" />
        </div>
        <Skeleton className="aspect-[4/3] rounded-2xl" />
      </div>
    </LoadingScreen>
  )
}

/** /privacidade: heading and paragraphs of text. */
function PrivacyLoadingScreen() {
  return (
    <LoadingScreen name="privacidade" className="max-w-3xl">
      <PageHeading />
      <div className="mt-10 space-y-8">
        <TextLines lines={5} />
        <TextLines lines={4} />
      </div>
    </LoadingScreen>
  )
}

/** The placeholder for the page at `target` (path and query), or nothing for a page without one. */
export function LoadingScreenFor({ target }: { target: string }) {
  const { pathname } = new URL(target, 'http://localhost')
  if (pathname === '/') return <HomeLoadingScreen />
  if (pathname === '/artigos') return <ArticlesLoadingScreen />
  if (pathname.startsWith('/artigo/')) return <ArticleLoadingScreen />
  if (pathname === '/encontre-uma-igreja') return <FindChurchLoadingScreen />
  if (pathname === '/privacidade') return <PrivacyLoadingScreen />
  return null
}
