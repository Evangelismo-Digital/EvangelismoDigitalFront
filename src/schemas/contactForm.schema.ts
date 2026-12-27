import { z } from 'zod'
import { PHONE_INVALID_MESSAGE, isValidBrazilPhone, normalizePhone } from '@/lib/phone'

const trimmed = (value: unknown) => (typeof value === 'string' ? value.trim() : value)

export const RELIGIOUS_CONSENT_REQUIRED_MESSAGE =
  'Para enviar esta informação, confirme que você é maior de 18 anos e autoriza o uso. Se preferir, desmarque a opção acima.'

/** The contact form ("Fale conosco"): name, surname and email required, Brazilian phone optional. */
export const contactFormSchema = z.object({
  name: z.preprocess(trimmed, z.string().nonempty('Digite um nome.').min(2, 'Digite um nome válido.')),
  lastName: z.preprocess(trimmed, z.string().nonempty('Digite um sobrenome.').min(2, 'Digite um sobrenome válido.')),
  email: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
    z.string().nonempty('Digite um email.').email('Digite um email válido.'),
  ),
  // Optional: blank is accepted, anything typed must be a Brazilian number with its area code.
  phone: z
    .string()
    .transform(normalizePhone)
    .refine((value) => value === '' || isValidBrazilPhone(value), PHONE_INVALID_MESSAGE),
  decisaoPorCristo: z.boolean().optional(),
  // 18+ and consent for the answer above: it is religious, so sensitive data (LGPD, art. 11).
  religiousDataConsent: z.boolean().optional(),
  // Explicit marketing e-mail opt-in: unticked by default, never inferred from sending the form.
  marketingOptIn: z.boolean().optional(),
}).refine((form) => !form.decisaoPorCristo || form.religiousDataConsent === true, {
  path: ['religiousDataConsent'],
  message: RELIGIOUS_CONSENT_REQUIRED_MESSAGE,
})

export type ContactFormInput = z.input<typeof contactFormSchema>
export type ContactFormData = z.output<typeof contactFormSchema>
