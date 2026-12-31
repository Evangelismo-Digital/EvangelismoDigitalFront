import { afterEach, describe, expect, it, vi } from 'vitest'

const ORIGINAL_FLAG = process.env.CONFIG_WEB3FORMS_CONTACT_FORM_ENABLED

afterEach(() => {
  if (ORIGINAL_FLAG === undefined) {
    delete process.env.CONFIG_WEB3FORMS_CONTACT_FORM_ENABLED
  } else {
    process.env.CONFIG_WEB3FORMS_CONTACT_FORM_ENABLED = ORIGINAL_FLAG
  }
  vi.resetModules()
})

describe('env', () => {
  it('enables Web3Forms contact form only when CONFIG_WEB3FORMS_CONTACT_FORM_ENABLED is exactly "true"', async () => {
    process.env.CONFIG_WEB3FORMS_CONTACT_FORM_ENABLED = 'true'
    vi.resetModules()
    expect((await import('@/lib/env')).WEB3FORMS_CONTACT_FORM_ENABLED).toBe(true)

    for (const value of ['false', '', 'TRUE', undefined]) {
      if (value === undefined) {
        delete process.env.CONFIG_WEB3FORMS_CONTACT_FORM_ENABLED
      } else {
        process.env.CONFIG_WEB3FORMS_CONTACT_FORM_ENABLED = value
      }
      vi.resetModules()
      expect((await import('@/lib/env')).WEB3FORMS_CONTACT_FORM_ENABLED).toBe(false)
    }
  })
})
