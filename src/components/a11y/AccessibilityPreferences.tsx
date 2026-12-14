'use client'

import { Accessibility, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useA11yPreferences } from '@/hooks/useA11yPreferences'
import { FONT_SCALES, type A11yPreferences, type FontScale } from '@/lib/a11y/preferences'

const FONT_SCALE_LABELS: Record<FontScale, string> = {
  100: 'Padrão',
  115: 'Grande',
  130: 'Maior',
}

type ToggleKey = Exclude<keyof A11yPreferences, 'fontScale'>

/** Plain-language options: each says what changes on the page. */
const TOGGLES: Array<{ key: ToggleKey; label: string; description: string }> = [
  {
    key: 'highContrast',
    label: 'Alto contraste',
    description: 'Deixa textos e bordas mais escuros e sublinha os links.',
  },
  {
    key: 'reduceMotion',
    label: 'Reduzir movimento',
    description: 'Desliga animações e rolagens suaves.',
  },
  {
    key: 'readableFont',
    label: 'Fonte mais legível',
    description: 'Usa a fonte Atkinson Hyperlegible, criada para pessoas com baixa visão.',
  },
]

/** Header button that opens the accessibility preferences. */
export function AccessibilityPreferences() {
  const { preferences, update, reset } = useA11yPreferences()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Preferências de acessibilidade" title="Acessibilidade">
          <Accessibility className="size-5" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Acessibilidade</DialogTitle>
          <DialogDescription>Ajuste a leitura do site. Suas escolhas ficam salvas neste navegador.</DialogDescription>
        </DialogHeader>

        <div role="group" aria-labelledby="a11y-font-scale-label" className="space-y-2">
          <p id="a11y-font-scale-label" className="text-sm font-semibold">
            Tamanho do texto
          </p>
          <ToggleGroup
            type="single"
            variant="outline"
            value={String(preferences.fontScale)}
            onValueChange={(value) => value && update({ fontScale: Number(value) as FontScale })}
            className="w-full"
          >
            {FONT_SCALES.map((scale) => (
              <ToggleGroupItem
                key={scale}
                value={String(scale)}
                className="h-11 flex-1 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary-hover"
                aria-label={`${FONT_SCALE_LABELS[scale]} (${scale}%)`}
              >
                {FONT_SCALE_LABELS[scale]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <ul className="divide-y divide-border rounded-lg border">
          {TOGGLES.map(({ key, label, description }) => (
            <li key={key} className="flex items-start justify-between gap-4 p-4">
              <div>
                <label htmlFor={`a11y-${key}`} className="text-sm font-semibold">
                  {label}
                </label>
                <p id={`a11y-${key}-description`} className="mt-1 text-sm text-muted-foreground">
                  {description}
                </p>
              </div>
              <Switch
                id={`a11y-${key}`}
                checked={preferences[key]}
                onCheckedChange={(checked) => update({ [key]: checked })}
                aria-describedby={`a11y-${key}-description`}
                className="mt-0.5"
              />
            </li>
          ))}
        </ul>

        <DialogFooter>
          <Button variant="outline" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            Restaurar padrão
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
