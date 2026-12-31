import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ChurchListView, { MISSING_ADDRESS_TEXT } from '@/components/church/ChurchListView'
import { toChurchItem } from '@/lib/googleMapsUrl'
import type { TravelMode } from '@/lib/travelMode'
import { backendChurch, fiveBackendChurches } from '@/test/churchFixtures'

const churches = fiveBackendChurches().map(toChurchItem)

const origin = { latitude: -22.8968, longitude: -43.1236 }

const renderList = (items = churches, userCep = '24020085', mode: TravelMode = 'pedestrian') =>
  render(<ChurchListView userCep={userCep} mode={mode} churches={items} origin={origin} />)

const stops = () => within(screen.getByRole('list')).getAllByRole('listitem')

describe('ChurchListView', () => {
  it('labels the section with its heading and starts the route at the formatted CEP', () => {
    renderList()

    const section = screen.getByRole('region', { name: 'Igrejas mais próximas' })
    expect(within(section).getByRole('heading', { level: 3, name: 'Igrejas mais próximas' })).toBeInTheDocument()
    expect(within(section).getByText('CEP 24020-085')).toBeInTheDocument()
  })

  it('renders an ordered list with one stop per church, in order', () => {
    renderList()

    expect(screen.getByRole('list').tagName).toBe('OL')
    expect(stops()).toHaveLength(5)
    expect(screen.getAllByRole('heading', { level: 4 }).map((h) => h.textContent)).toEqual(churches.map((c) => c.name))
  })

  it('never shows more than five churches', () => {
    const six = [...churches, toChurchItem(backendChurch({ publicId: 'church-6', name: 'Sexta Igreja', distanceKm: 9 }))]

    renderList(six)

    expect(stops()).toHaveLength(5)
    expect(screen.queryByText('Sexta Igreja')).not.toBeInTheDocument()
  })

  it('marks only the nearest stop', () => {
    renderList()

    expect(within(stops()[0]).getByText('Mais próxima')).toBeInTheDocument()
    expect(screen.getAllByText('Mais próxima')).toHaveLength(1)
    expect(stops()[0]).toHaveAttribute('data-nearest', 'true')
    stops().slice(1).forEach((stop) => expect(stop).not.toHaveAttribute('data-nearest'))
  })

  it('shows walking distances in pt-BR', () => {
    renderList()

    expect(within(stops()[0]).getByText('450 m a pé')).toBeInTheDocument()
    expect(within(stops()[1]).getByText('1,4 km a pé')).toBeInTheDocument()
  })

  it('shows driving distances when travelling by transport', () => {
    renderList(churches, '24020085', 'transport')

    expect(within(stops()[0]).getByText('450 m por transporte')).toBeInTheDocument()
    expect(screen.queryByText(/a pé/)).not.toBeInTheDocument()
  })

  it('shows the full address, or the approved fallback when it is missing', () => {
    renderList()

    expect(within(stops()[0]).getByText('R. da Conceição, 100 - Centro, Niterói - RJ')).toBeInTheDocument()
    expect(within(stops()[2]).getByText(MISSING_ADDRESS_TEXT)).toBeInTheDocument()
    expect(MISSING_ADDRESS_TEXT).toBe('Endereço não informado — toque para ver no mapa.')
  })

  it('announces the church name, distance and travel mode on the directions link', () => {
    renderList()

    expect(within(stops()[0]).getByRole('link', { name: /^Como chegar/ })).toHaveAccessibleName(
      'Como chegar a Igreja Batista Central a pé pelo Google Maps (abre em nova aba).'
    )
    expect(within(stops()[2]).getByRole('link', { name: /^Como chegar/ })).toHaveAccessibleName(
      'Como chegar a Comunidade Evangélica Ingá a pé pelo Google Maps (abre em nova aba).'
    )
  })

  it('offers walking directions when travelling on foot', () => {
    renderList()

    const link = within(stops()[1]).getByRole('link', { name: /Como chegar a Igreja Presbiteriana Icaraí a pé/ })
    expect(link).toHaveAttribute('href', 'https://www.google.com/maps/dir/?api=1&origin=-22.896800%2C-43.123600&destination=-22.903000%2C-43.108000&travelmode=walking')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).toHaveTextContent('Como chegar?')
  })

  it('offers driving directions when travelling by transport', () => {
    renderList(churches, '24020085', 'transport')

    const link = within(stops()[1]).getByRole('link', { name: /Como chegar a Igreja Presbiteriana Icaraí por transporte/ })
    expect(link).toHaveAttribute('href', 'https://www.google.com/maps/dir/?api=1&origin=-22.896800%2C-43.123600&destination=-22.903000%2C-43.108000&travelmode=driving')
  })

  it('starts every "Como chegar?" at the searched CEP', () => {
    renderList()

    for (const stop of stops()) {
      expect(within(stop).getByRole('link', { name: /Como chegar/ }).getAttribute('href')).toMatch(
        /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&origin=-22\.896800%2C-43\.123600&destination=/
      )
    }
  })

  it('leaves the start to the device when the backend sent no origin', () => {
    render(<ChurchListView userCep="24020085" mode="pedestrian" churches={churches} />)

    const link = within(stops()[0]).getByRole('link', { name: /Como chegar/ })
    expect(link).toHaveAttribute('href', 'https://www.google.com/maps/dir/?api=1&destination=-22.894623%2C-43.123987&travelmode=walking')
  })

  it('does not nest links and shows no raw coordinates', () => {
    const { container } = renderList()

    expect(container.querySelectorAll('a a')).toHaveLength(0)
    expect(screen.getAllByRole('link')).toHaveLength(5)
    expect(container.textContent).not.toMatch(/-22\.\d{4}/)
  })

  it('decorates every stop with its two inline icons, hidden from screen readers', () => {
    renderList()

    for (const stop of stops()) {
      const icons = stop.querySelectorAll('svg')
      expect(icons).toHaveLength(2)
      icons.forEach((icon) => expect(icon).toHaveAttribute('aria-hidden', 'true'))
      expect(stop.querySelector('p svg')).not.toBeNull()
      expect(within(stop).getByRole('link', { name: /Como chegar/ }).querySelector('svg')).not.toBeNull()
    }
  })

  it('draws a route marker for the origin and every stop, hidden from screen readers', () => {
    const { container } = renderList()

    expect(container.querySelectorAll('[data-route-marker="origin"]')).toHaveLength(1)
    expect(container.querySelectorAll('[data-route-marker="stop"]')).toHaveLength(5)
    container.querySelectorAll('[data-route-marker]').forEach((marker) => {
      expect(marker).toHaveAttribute('aria-hidden', 'true')
    })
  })

  it('renders an empty list without crashing', () => {
    renderList([])

    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })

  it('keeps an unformattable CEP as typed', () => {
    renderList(churches, '2402')

    expect(screen.getByText('CEP 2402')).toBeInTheDocument()
  })

  it('displays denomination badge (hiding OTHER), formatted phone, and website without nesting links', () => {
    const enriched = [
      toChurchItem(
        backendChurch({
          publicId: 'ipb-1',
          name: '1ª Igreja Presbiteriana de Barretos',
          denomination: 'IPB',
          phone: '1733222729',
          email: 'contato@ipbarretos.com.br',
          website: 'https://www.ipbarretos.com.br',
        }),
      ),
      toChurchItem(
        backendChurch({
          publicId: 'other-1',
          name: 'Igreja Local',
          denomination: 'OTHER',
          phone: null,
          website: null,
          distanceKm: 1.2,
          distanceMeters: 1200,
        }),
      ),
      toChurchItem(
        backendChurch({
          publicId: 'phone-only',
          name: 'Igreja Só Telefone',
          denomination: undefined,
          phone: '21987654321',
          website: null,
          distanceKm: 1.5,
          distanceMeters: 1500,
        }),
      ),
      toChurchItem(
        backendChurch({
          publicId: 'web-only',
          name: 'Igreja Só Site',
          denomination: undefined,
          phone: null,
          website: 'https://sub.www.igreja.org',
          distanceKm: 1.8,
          distanceMeters: 1800,
        }),
      ),
      toChurchItem(
        backendChurch({
          publicId: 'bad-url',
          name: 'Igreja URL Bruta',
          denomination: undefined,
          phone: null,
          website: 'not-a-valid-url',
          distanceKm: 2.1,
          distanceMeters: 2100,
        }),
      ),
    ]

    const { container } = renderList(enriched)

    expect(container.querySelectorAll('a a')).toHaveLength(0)
    expect(within(stops()[0]).getByText('IPB')).toBeInTheDocument()
    expect(within(stops()[0]).getByRole('link', { name: /\(17\) 3322-2729/ })).toHaveAttribute('href', 'tel:1733222729')
    expect(within(stops()[0]).getByRole('link', { name: 'ipbarretos.com.br' })).toHaveAttribute(
      'href',
      'https://www.ipbarretos.com.br',
    )
    expect(within(stops()[1]).queryByText('OTHER')).not.toBeInTheDocument()
    expect(stops()[1].querySelectorAll('[data-slot="badge"]')).toHaveLength(0)
    expect(stops()[1].querySelector('div.mt-2')).toBeNull()
    expect(within(stops()[2]).getByRole('link', { name: /\(21\) 98765-4321/ })).toHaveAttribute('href', 'tel:21987654321')
    expect(stops()[2].querySelectorAll('[data-slot="badge"]')).toHaveLength(0)
    expect(within(stops()[3]).getByRole('link', { name: 'sub.www.igreja.org' })).toHaveAttribute(
      'href',
      'https://sub.www.igreja.org',
    )
    expect(within(stops()[4]).getByRole('link', { name: 'not-a-valid-url' })).toHaveAttribute(
      'href',
      'not-a-valid-url',
    )
  })
})
