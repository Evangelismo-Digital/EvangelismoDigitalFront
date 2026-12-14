'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Car, CircleAlert, Footprints, Loader2, Mail, MapPin, Phone, RotateCw, Search } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type ComponentType } from 'react'
import { useForm } from 'react-hook-form'
import ChurchListView from '@/components/church/ChurchListView'
import ChurchRouteIllustration from '@/components/church/ChurchRouteIllustration'
import { FormField } from '@/components/contact/FormField'
import { Section, SectionHeader } from '@/components/home/Section'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import useNearestChurches, { nearestChurchesQueryKey } from '@/hooks/useNearestChurches'
import { scrollBehavior } from '@/lib/a11y/preferences'
import { track } from '@/lib/analytics/analytics'
import { churchSearchEvent } from '@/lib/analytics/events'
import { maskPhone } from '@/lib/phone'
import { DEFAULT_TRAVEL_MODE, TRAVEL_MODES, isTravelMode, type TravelMode } from '@/lib/travelMode'
import { cn } from '@/lib/utils'
import { churchSearchSchema, type ChurchSearchData, type ChurchSearchInput } from '@/schemas/churchSearch.schema'
import { sendChurchSearchLead } from '@/services/churchSearchLead.service'
import {
  NEAREST_CHURCHES_MESSAGES,
  NearestChurchesError,
  maskCep,
  type NearestChurchesSearch,
} from '@/services/nearestChurches.service'

export const NO_CHURCHES_WALKING_MESSAGE = 'Nenhuma igreja a até 10 km a pé desse CEP.'

export const CORREIOS_CEP_SEARCH_URL = 'https://buscacepinter.correios.com.br/app/endereco/index.php'

const RETRYABLE_ERRORS = new Set<NearestChurchesError['kind']>(['rate-limited', 'unavailable'])

const MODE_OPTIONS: TravelMode[] = ['pedestrian', 'transport']

const MODE_ICONS: Record<TravelMode, ComponentType<{ className?: string }>> = { pedestrian: Footprints, transport: Car }

const FIELD_ID = 'find-church'

interface FindNearestChurchProps {
  /** The section heading (h2); the church finder page uses its own h1 above it. */
  title?: string
  description?: string
  /** Small label above the title; the church finder page has its own and passes `null`. */
  eyebrow?: string | null
}

export function FindNearestChurch({
  title = 'Encontre uma igreja perto de você',
  description = 'digite seu CEP para se conectar com nossa equipe de voluntários e com igrejas perto de você.',
  eyebrow = 'Comunidade',
}: FindNearestChurchProps = {}) {
  const queryClient = useQueryClient()
  const cepHintId = `${FIELD_ID}-cep-hint`
  const cepErrorId = `${FIELD_ID}-cep-error`
  const emailNoticeId = `${FIELD_ID}-email-notice`
  const emailErrorId = `${FIELD_ID}-email-error`
  const phoneErrorId = `${FIELD_ID}-phone-error`
  const [search, setSearch] = useState<NearestChurchesSearch | null>(null)
  // The contact given with the last submitted search, reused when that search is repeated by car or on foot.
  const searchContact = useRef({ email: '', phone: '' })
  // The search still to be reported to the team, once its result is known.
  const pendingLead = useRef<(NearestChurchesSearch & { email: string; phone: string }) | null>(null)
  // Counts searches, so repeating one already on screen is reported (and scrolled to) too.
  const [searchCount, setSearchCount] = useState(0)
  const resultsRef = useRef<HTMLDivElement>(null)
  const nearest = useNearestChurches(search)
  // A failed query keeps its "error" status while "Tentar novamente" fetches it again, so only an idle error is
  // final. A new search never waits on that state (it restarts from "pending").
  const resultKnown = nearest.data !== undefined || (nearest.status === 'error' && nearest.fetchStatus === 'idle')

  // Reported from the result on screen rather than a fetch of its own, so the backend is called once.
  useEffect(() => {
    const lead = pendingLead.current
    if (lead === null || !resultKnown) {
      return
    }
    pendingLead.current = null
    sendChurchSearchLead({ ...lead, nearestChurchName: nearest.data?.churches[0].name ?? null }).catch((err: unknown) =>
      console.error('Falha ao enviar o contato da busca de igreja:', err),
    )
    // Analytics (only with consent) gets the outcome alone: never the CEP or the email.
    const noChurches = nearest.error instanceof NearestChurchesError && nearest.error.kind === 'no-churches'
    track(churchSearchEvent(window.location.pathname, lead.mode, nearest.data?.churches.length ?? null, noChurches))
  }, [searchCount, resultKnown, nearest.data, nearest.error])

  // Each search brings its results into view: once while loading, and again once the list (or error) is
  // shown, since near the end of the page a short loading line cannot be scrolled up to the top yet.
  // The scroll margin clears the fixed header. A smooth scroll aims once, so it waits for the web fonts.
  const scrollPending = useRef(false)
  useEffect(() => {
    if (!scrollPending.current) {
      return
    }
    if (resultKnown) {
      scrollPending.current = false
    }
    void Promise.resolve(document.fonts?.ready).then(() => {
      resultsRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    })
  }, [searchCount, resultKnown])

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ChurchSearchInput, unknown, ChurchSearchData>({
    resolver: zodResolver(churchSearchSchema),
    mode: 'onBlur',
    defaultValues: { mode: DEFAULT_TRAVEL_MODE, phone: '' },
  })

  // Every search is reported to the team, with the email, once its result is known;
  // a failed search or one that found nothing says no church was found.
  const runSearch = (next: NearestChurchesSearch) => {
    // Searching again after a failure asks the backend again instead of showing the old error.
    const queryKey = nearestChurchesQueryKey(next)
    if (queryClient.getQueryState(queryKey)?.status === 'error') {
      void queryClient.invalidateQueries({ queryKey })
    }
    pendingLead.current = { ...next, ...searchContact.current }
    scrollPending.current = true
    setSearch(next)
    setSearchCount((count) => count + 1)
  }

  const cepField = register('cep')
  const phoneField = register('phone')
  const modeField = register('mode')
  // Switching the travel mode after a search repeats it for the same CEP.
  const onModeChange = (event: ChangeEvent<HTMLInputElement>) => {
    void modeField.onChange(event)
    const mode = event.target.value
    if (search !== null && isTravelMode(mode)) {
      runSearch({ cep: search.cep, mode })
    }
  }

  const onSubmit = ({ mode, cep, email, phone }: ChurchSearchData) => {
    searchContact.current = { email, phone }
    runSearch({ cep, mode })
  }

  const searchByCar = (cep: string) => {
    setValue('mode', 'transport')
    runSearch({ cep, mode: 'transport' })
  }

  // A first-time search; refreshing a saved result in the background is not "searching".
  const isSearching = nearest.data === undefined && nearest.fetchStatus === 'fetching'
  // Anything that is not a mapped backend error (including an offline pause) is shown as "unavailable".
  const errorKind = nearest.error instanceof NearestChurchesError ? nearest.error.kind : 'unavailable'

  const renderResults = () => {
    if (search === null) {
      return null
    }

    if (isSearching) {
      return (
        <div className="space-y-3" role="status">
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-brand" aria-hidden="true" />
            Buscando as igrejas mais próximas...
          </p>
          <div className="space-y-3" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <div key={index} className="h-24 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </div>
      )
    }

    // A saved result stays on screen even if refreshing it fails.
    if (nearest.data) {
      return <ChurchListView userCep={search.cep} mode={search.mode} churches={nearest.data.churches} origin={nearest.data.origin} />
    }

    const walkingFoundNothing = errorKind === 'no-churches' && search.mode === 'pedestrian'

    // Failed, or paused because the device is offline (it resumes on reconnect).
    return (
      <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive-soft p-5">
        <p className="flex gap-2 text-sm font-medium text-foreground">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          {walkingFoundNothing ? NO_CHURCHES_WALKING_MESSAGE : NEAREST_CHURCHES_MESSAGES[errorKind]}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {walkingFoundNothing && (
            <Button type="button" variant="outline" onClick={() => searchByCar(search.cep)}>
              <Car aria-hidden="true" />
              Ver igrejas por transporte
            </Button>
          )}
          {RETRYABLE_ERRORS.has(errorKind) && (
            <Button type="button" variant="outline" onClick={() => nearest.refetch()}>
              <RotateCw aria-hidden="true" />
              Tentar novamente
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <Section id="encontre-uma-igreja" labelledBy="find-church-title" className="bg-card border-t">
      <SectionHeader
        id="find-church-title"
        eyebrow={eyebrow ?? undefined}
        title={title}
        description={description}
      />

      {/* After a search the results take the illustration's place: beside the form, or under it on small screens. */}
      <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="order-1 rounded-2xl border bg-background p-4 shadow-card sm:p-8 lg:order-2">
          <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="flex flex-col gap-2">
            <fieldset className="mb-4">
              <legend className="mb-2 text-sm font-semibold text-foreground">Como você vai até a igreja?</legend>
              <div className="grid grid-cols-1 gap-1 rounded-xl border bg-card p-1 min-[370px]:grid-cols-2">
                {MODE_OPTIONS.map((mode) => {
                  const ModeIcon = MODE_ICONS[mode]
                  return (
                    <label
                      key={mode}
                      className="relative flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
                    >
                      <input type="radio" value={mode} className="sr-only" {...modeField} onChange={onModeChange} />
                      <ModeIcon className="size-4" aria-hidden="true" />
                      {TRAVEL_MODES[mode].option}
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <FormField
              id={`${FIELD_ID}-cep`}
              label="CEP"
              icon={<MapPin />}
              hintId={cepHintId}
              hint={
                <>
                  {'CEP é o código postal de 8 números do seu endereço, como 24230-100. Não sabe o seu? '}
                  <a
                    className="font-medium text-primary underline underline-offset-2 hover:text-brand"
                    href={CORREIOS_CEP_SEARCH_URL}
                    data-analytics="correios"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Consulte nos Correios (abre em nova aba)"
                  >
                    Consulte nos Correios
                  </a>
                  .
                </>
              }
              error={errors.cep?.message}
              errorId={cepErrorId}
            >
              <Input
                id={`${FIELD_ID}-cep`}
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="00000-000"
                maxLength={9}
                className="pl-9 text-lg font-semibold tracking-wider"
                aria-required="true"
                aria-invalid={errors.cep ? true : undefined}
                aria-describedby={errors.cep ? `${cepHintId} ${cepErrorId}` : cepHintId}
                {...cepField}
                onChange={(event) => {
                  event.target.value = maskCep(event.target.value)
                  return cepField.onChange(event)
                }}
              />
            </FormField>

            <FormField
              id={`${FIELD_ID}-email`}
              label="Email"
              icon={<Mail />}
              hintId={emailNoticeId}
              hint="Nossa equipe poderá entrar em contato para ajudar você a conhecer uma igreja."
              error={errors.email?.message}
              errorId={emailErrorId}
            >
              <Input
                id={`${FIELD_ID}-email`}
                type="email"
                autoComplete="email"
                placeholder="seu@email.com"
                className="pl-9"
                aria-required="true"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? `${emailNoticeId} ${emailErrorId}` : emailNoticeId}
                {...register('email')}
              />
            </FormField>

            <FormField id={`${FIELD_ID}-phone`} label="Telefone (opcional)" icon={<Phone />} error={errors.phone?.message} errorId={phoneErrorId}>
              <Input
                id={`${FIELD_ID}-phone`}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="(21) 98765-4321"
                maxLength={15}
                className="pl-9"
                aria-invalid={errors.phone ? true : undefined}
                aria-describedby={errors.phone ? phoneErrorId : undefined}
                {...phoneField}
                onChange={(event) => {
                  event.target.value = maskPhone(event.target.value)
                  return phoneField.onChange(event)
                }}
              />
            </FormField>

            <Button type="submit" size="lg" className="mt-2 w-full" disabled={isSearching}>
              {isSearching ? <Loader2 data-spinner className="animate-spin" aria-hidden="true" /> : <Search aria-hidden="true" />}
              {isSearching ? 'Buscando...' : 'Buscar igrejas'}
            </Button>
          </form>
        </div>

        <div
          ref={resultsRef}
          data-search-results
          aria-live="polite"
          aria-busy={isSearching}
          className={cn('order-2 scroll-mt-[calc(var(--header-height)+1rem)] lg:order-1', search === null && 'lg:self-stretch')}
        >
          {search === null ? (
            <div data-search-placeholder className="hidden h-full flex-col justify-center rounded-2xl border border-dashed bg-background/60 p-8 lg:flex">
              <ChurchRouteIllustration className="mx-auto w-full max-w-sm" />
              <p className="mx-auto mt-6 max-w-sm text-center text-sm leading-relaxed text-muted-foreground">
                Mostramos as igrejas mais próximas do seu CEP, com a distância e o caminho até cada uma pelo Google Maps.
              </p>
            </div>
          ) : (
            renderResults()
          )}
        </div>
      </div>
    </Section>
  )
}
