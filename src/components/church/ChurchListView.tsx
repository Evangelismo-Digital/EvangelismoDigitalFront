import { ArrowRight, Globe, MapPin, Phone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { buildGoogleMapsUrl, formatDistancePtBr, type ChurchItem, type Coordinates } from '@/lib/googleMapsUrl'
import { formatPhone, normalizePhone } from '@/lib/phone'
import { TRAVEL_MODES, type TravelMode } from '@/lib/travelMode'
import { cn } from '@/lib/utils'
import { MAX_CHURCHES, formatCep } from '@/services/nearestChurches.service'

export const MISSING_ADDRESS_TEXT = 'Endereço não informado — toque para ver no mapa.'

interface ChurchListViewProps {
  userCep: string
  mode: TravelMode
  churches: ChurchItem[]
  /** The searched CEP's point, where "Como chegar" starts; `null` leaves it to the device's location. */
  origin?: Coordinates | null
}

function formatWebsiteLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** The nearest churches drawn as stops on a route that starts at the searched CEP. */
function ChurchListView({ userCep, mode, churches, origin = null }: ChurchListViewProps) {
  const headingId = 'church-list-heading'
  const travel = TRAVEL_MODES[mode]
  const visibleChurches = churches.slice(0, MAX_CHURCHES)

  return (
    <section aria-labelledby={headingId} className="rounded-2xl border bg-background p-5 sm:p-6">
      <h3 id={headingId} className="text-lg font-semibold text-primary">
        Igrejas mais próximas
      </h3>

      <div className="relative mt-4">
        <p className="relative flex items-center gap-3 pb-4 text-sm font-semibold text-foreground">
          <span data-route-marker="origin" className="relative z-10 size-4 shrink-0 rounded-full border-4 border-primary bg-card" aria-hidden="true" />
          {`CEP ${formatCep(userCep)}`}
        </p>

        {/* The dotted line joining the CEP to every church. */}
        <span className="absolute top-3 bottom-8 left-[7px] border-l-2 border-dashed border-border" aria-hidden="true" />

        <ol className="relative space-y-3">
          {visibleChurches.map((church, index) => {
            const isNearest = index === 0
            const distance = `${formatDistancePtBr(church.distanceKm)} ${travel.distanceSuffix}`
            const address = church.address ?? MISSING_ADDRESS_TEXT
            const denomination = church.denomination && church.denomination !== 'OTHER' ? church.denomination : null
            const phoneDigits = church.phone ? normalizePhone(church.phone) : ''
            const formattedPhone = phoneDigits ? formatPhone(phoneDigits) : null
            const website = church.website ?? null

            return (
              <li key={church.id} data-nearest={isNearest || undefined} className="relative flex gap-3">
                <span
                  data-route-marker="stop"
                  className={cn(
                    'relative z-10 mt-5 size-4 shrink-0 rounded-full border-2 bg-card',
                    isNearest ? 'border-brand bg-brand' : 'border-primary',
                  )}
                  aria-hidden="true"
                />
                {/* The whole card opens the directions: the link below stretches over it. */}
                <div
                  className={cn(
                    'relative min-w-0 flex-1 rounded-xl border bg-card p-4 shadow-xs transition-colors hover:border-primary/40',
                    isNearest && 'border-brand/40 ring-1 ring-brand/20',
                  )}
                >
                  <p className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-brand">{distance}</span>
                    {isNearest && <Badge className="bg-brand-soft text-brand-strong">Mais próxima</Badge>}
                    {denomination && <Badge variant="outline">{denomination}</Badge>}
                  </p>
                  <h4 className="mt-1 text-base font-semibold text-foreground">{church.name}</h4>
                  <p className="mt-1 flex gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>{address}</span>
                  </p>
                  {(formattedPhone || website) && (
                    <div className="relative z-10 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      {formattedPhone && (
                        <a
                          href={`tel:${phoneDigits}`}
                          className="inline-flex items-center gap-1.5 hover:text-primary hover:underline"
                        >
                          <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                          <span>{formattedPhone}</span>
                        </a>
                      )}
                      {website && (
                        <a
                          href={website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 hover:text-primary hover:underline"
                        >
                          <Globe className="size-3.5 shrink-0" aria-hidden="true" />
                          <span>{formatWebsiteLabel(website)}</span>
                        </a>
                      )}
                    </div>
                  )}
                  <a
                    className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-semibold text-primary underline-offset-4 after:absolute after:inset-0 after:rounded-xl hover:text-brand hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
                    href={buildGoogleMapsUrl(church, 'directions', travel.googleTravelMode, origin)}
                    data-analytics="maps-directions"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Como chegar a ${church.name} ${travel.distanceSuffix} pelo Google Maps (abre em nova aba).`}
                  >
                    Como chegar?
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

export default ChurchListView
