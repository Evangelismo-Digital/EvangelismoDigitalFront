'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, CircleCheck, Loader2, Mail, Phone, Send, User } from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { FormField } from '@/components/contact/FormField'
import { ResultDialog } from '@/components/contact/ResultDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import useFormSubmission from '@/hooks/useFormSubmission'
import { track } from '@/lib/analytics/analytics'
import { contactFormStartEvent, contactFormSubmitEvent } from '@/lib/analytics/events'
import { maskPhone } from '@/lib/phone'
import { contactFormSchema, type ContactFormData, type ContactFormInput } from '@/schemas/contactForm.schema'
import type { FormSubmissionData } from '@/types/FormSubmissionData'

export const DEFAULT_ERROR_MESSAGE = 'Erro ao enviar formulário. Tente novamente mais tarde.'

const FIELD_ID = 'form-contato'

const inputClass = 'pl-9'
const checkboxLabelClass =
  // Stryker disable next-line StringLiteral: styling only, checked by the visual baselines, not by unit tests.
  'flex cursor-pointer items-start gap-3 rounded-lg border bg-background p-3 text-sm transition-colors hover:border-primary/40 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring'
// Stryker disable next-line StringLiteral: styling only, checked by the visual baselines, not by unit tests.
const checkboxClass = 'mt-0.5 size-5 shrink-0 cursor-pointer accent-primary'

/** "Fale conosco": sent to the backend (Brevo outbox by default; legacy Web3Forms via env flag); the result is shown in a dialog. */
export function ContactForm() {
  const [successData, setSuccessData] = useState<{ data: ContactFormData; alreadySubmitted: boolean } | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormInput, unknown, ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    // Stryker disable next-line ObjectLiteral: equivalent — react-hook-form reads an unchecked box as false and an empty input as '' without defaults, and reset() restores the same DOM state; the "unticks the box again after a successful send" test passes either way.
    defaultValues: { name: '', lastName: '', email: '', phone: '', decisaoPorCristo: false, marketingOptIn: false },
  })

  const phoneField = register('phone')
  const decided = useWatch({ control, name: 'decisaoPorCristo' })
  const submission = useFormSubmission()
  // One `form_start` per filling-in, on the first keystroke; analytics only runs with consent.
  const started = useRef(false)
  const onFormInput = () => {
    if (!started.current) {
      started.current = true
      track(contactFormStartEvent(window.location.pathname))
    }
  }

  async function send(data: ContactFormData) {
    const payload: FormSubmissionData = {
      name: data.name,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      decisaoPorCristo: !!data.decisaoPorCristo,
      religiousDataConsent: data.religiousDataConsent === true,
      location: '',
      marketingOptIn: data.marketingOptIn === true,
    }

    try {
      const outcome = await submission.mutateAsync(payload)
      track(contactFormSubmitEvent(window.location.pathname, true))
      started.current = false
      reset()
      setErrorMessage(null)
      setSuccessData({ data, alreadySubmitted: outcome.status === 'already_submitted' })
    } catch (err: unknown) {
      console.error('Error submitting form: ', err)
      track(contactFormSubmitEvent(window.location.pathname, false))
      setErrorMessage(err instanceof Error && err.message ? err.message : DEFAULT_ERROR_MESSAGE)
    }
  }

  const describedBy = (field: keyof ContactFormInput) => (errors[field] ? `${FIELD_ID}-${field.toLowerCase()}-error` : undefined)

  return (
    <>
      <form onSubmit={(event) => void handleSubmit(send)(event)} onInput={onFormInput} name="form" noValidate className="flex flex-col gap-2">
        <div className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
          <FormField id={`${FIELD_ID}-name`} label="Nome:" icon={<User />} error={errors.name?.message} errorId={`${FIELD_ID}-name-error`}>
            <Input
              id={`${FIELD_ID}-name`}
              type="text"
              placeholder="Seu nome"
              autoComplete="given-name"
              className={inputClass}
              aria-required="true"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={describedBy('name')}
              {...register('name')}
            />
          </FormField>

          <FormField
            id={`${FIELD_ID}-lastname`}
            label="Sobrenome:"
            icon={<User />}
            error={errors.lastName?.message}
            errorId={`${FIELD_ID}-lastname-error`}
          >
            <Input
              id={`${FIELD_ID}-lastname`}
              type="text"
              placeholder="Seu sobrenome"
              autoComplete="family-name"
              className={inputClass}
              aria-required="true"
              aria-invalid={errors.lastName ? true : undefined}
              aria-describedby={describedBy('lastName')}
              {...register('lastName')}
            />
          </FormField>
        </div>

        <FormField id={`${FIELD_ID}-email`} label="Email:" icon={<Mail />} error={errors.email?.message} errorId={`${FIELD_ID}-email-error`}>
          <Input
            id={`${FIELD_ID}-email`}
            type="email"
            placeholder="seu@email.com"
            autoComplete="email"
            className={inputClass}
            aria-required="true"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy('email')}
            {...register('email')}
          />
        </FormField>

        <FormField
          id={`${FIELD_ID}-phone`}
          label="Telefone (opcional):"
          icon={<Phone />}
          error={errors.phone?.message}
          errorId={`${FIELD_ID}-phone-error`}
        >
          <Input
            id={`${FIELD_ID}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="(21) 98765-4321"
            maxLength={15}
            className={inputClass}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={describedBy('phone')}
            {...phoneField}
            onChange={(event) => {
              event.target.value = maskPhone(event.target.value)
              return phoneField.onChange(event)
            }}
          />
        </FormField>

        <label className={checkboxLabelClass}>
          <input type="checkbox" className={checkboxClass} {...register('decisaoPorCristo')} />
          <span className="font-medium text-foreground">Tomou uma decisão por Jesus hoje? Clique aqui.</span>
        </label>

        {/* The answer above is religious, so sensitive data (LGPD, art. 11): it needs its own 18+ consent
            (text version 2026-12-v1 in the backend). Unticking the decision forgets this box. */}
        {decided && (
          <div className="flex flex-col gap-1.5">
            <label className={checkboxLabelClass}>
              <input
                type="checkbox"
                className={checkboxClass}
                aria-required="true"
                aria-invalid={errors.religiousDataConsent ? true : undefined}
                aria-describedby={describedBy('religiousDataConsent')}
                {...register('religiousDataConsent', { shouldUnregister: true })}
              />
              <span className="text-foreground">
                Sou maior de 18 anos e autorizo o ApologetIA a usar esta informação religiosa para entrar em contato comigo, conforme a LGPD.
              </span>
            </label>
            {errors.religiousDataConsent && (
              <p id={`${FIELD_ID}-religiousdataconsent-error`} role="alert" className="text-sm font-medium text-destructive">
                {errors.religiousDataConsent.message}
              </p>
            )}
          </div>
        )}

        {/* Marketing e-mail consent (text version 2026-12-v1 in the backend): unticked by default. */}
        <label className={checkboxLabelClass}>
          <input type="checkbox" className={checkboxClass} {...register('marketingOptIn')} />
          <span className="text-foreground">
            Quero receber e-mails do ApologetIA com novidades e conteúdos. Posso cancelar a inscrição a qualquer momento.
          </span>
        </label>

        <Button type="submit" size="lg" className="mt-4 w-full" disabled={submission.isPending}>
          {submission.isPending ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              <span>Enviando...</span>
            </>
          ) : (
            <>
              <Send aria-hidden="true" />
              <span>Enviar</span>
            </>
          )}
        </Button>
      </form>

      <ResultDialog
        open={successData !== null}
        onClose={() => setSuccessData(null)}
        tone="success"
        icon={<CircleCheck />}
        title={successData?.alreadySubmitted ? 'Contato já recebido!' : 'Formulário enviado!'}
        description={
          successData?.alreadySubmitted
            ? 'Já recebemos seu contato com este e-mail! Nossa equipe entrará em contato em breve.'
            : 'Seus dados foram recebidos com sucesso.'
        }
        closeLabel="OK"
      >
        {successData && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-muted p-4 text-sm">
            <dt className="font-semibold">Nome:</dt>
            <dd className="break-words">{`${successData.data.name} ${successData.data.lastName}`}</dd>
            <dt className="font-semibold">Email:</dt>
            <dd className="break-all">{successData.data.email}</dd>
          </dl>
        )}
      </ResultDialog>

      <ResultDialog
        open={errorMessage !== null}
        onClose={() => setErrorMessage(null)}
        tone="error"
        icon={<CircleAlert />}
        title="Erro no envio"
        description={errorMessage ?? DEFAULT_ERROR_MESSAGE}
        closeLabel="Fechar"
      />
    </>
  )
}
