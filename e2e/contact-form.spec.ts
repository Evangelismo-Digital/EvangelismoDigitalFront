import { type Page } from '@playwright/test'
import { expectNoAxeViolations } from './support/axe';
import { mockNetwork } from './support/network';
import { expect, test } from './support/test';

const expectNoHorizontalOverflow = async (page: Page) => {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
};

test.describe('Contact Form Component & Section', () => {
  test('renders the enhanced contact form with proper layout, icons, and inputs', async ({ page }, testInfo) => {
    await page.goto('/');

    const section = page.locator('#contato');
    await section.scrollIntoViewIfNeeded();

    await expect(section.getByRole('heading', { name: 'Gostaria de entrar em contato conosco?' })).toBeVisible();

    const nameInput = section.getByLabel(/Nome:/);
    const lastNameInput = section.getByLabel(/Sobrenome:/);
    const emailInput = section.getByLabel(/Email:/);
    const phoneInput = section.getByLabel(/Telefone \(opcional\):/);
    const checkbox = section.getByRole('checkbox', { name: /Tomou uma decisão por Jesus/ });
    const marketingOptIn = section.getByRole('checkbox', { name: /Quero receber e-mails do ApologetIA/ });
    const submitButton = section.getByRole('button', { name: /Enviar/ });

    await expect(nameInput).toBeVisible();
    await expect(lastNameInput).toBeVisible();
    await expect(emailInput).toBeVisible();
    await expect(phoneInput).toBeVisible();
    await expect(checkbox).toBeVisible();
    await expect(marketingOptIn).toBeVisible();
    await expect(marketingOptIn).not.toBeChecked();
    await expect(submitButton).toBeVisible();

    // Verify phone mask interaction
    await phoneInput.fill('21987654321');
    await expect(phoneInput).toHaveValue('(21) 98765-4321');

    // Verify touch target / minimum height for inputs
    const phoneBox = await phoneInput.boundingBox();
    expect(phoneBox).not.toBeNull();
    expect(phoneBox!.height).toBeGreaterThanOrEqual(44);

    const buttonBox = await submitButton.boundingBox();
    expect(buttonBox).not.toBeNull();
    expect(buttonBox!.height).toBeGreaterThanOrEqual(44);

    await expectNoHorizontalOverflow(page);

    await section.screenshot({ path: testInfo.outputPath('contact-form-section.png') });
  });

  test('a decision for Jesus asks for the 18+ consent, and is not sent without it', async ({ page }, testInfo) => {
    await mockNetwork(page);
    await page.goto('/');
    const section = page.locator('#contato');
    const consent = section.getByRole('checkbox', { name: /Sou maior de 18 anos e autorizo/ });
    await expect(consent).toHaveCount(0);

    await section.getByLabel(/Nome:/).fill('Maria');
    await section.getByLabel(/Sobrenome:/).fill('Silva');
    await section.getByLabel(/Email:/).fill('maria@email.com');
    await section.getByRole('checkbox', { name: /Tomou uma decisão por Jesus/ }).check();
    await section.getByRole('button', { name: /Enviar/ }).click();

    await expect(section.getByText(/confirme que você é maior de 18 anos/)).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
    await expectNoAxeViolations(page);
    await section.screenshot({ path: testInfo.outputPath('contact-form-religious-consent.png') });

    await consent.check();
    await expect(section.getByText(/confirme que você é maior de 18 anos/)).toHaveCount(0);
    await section.getByRole('button', { name: /Enviar/ }).click();
    await expect(page.getByRole('dialog', { name: 'Formulário enviado!' })).toBeVisible();
  });

  test('renders the contact form properly on the article page', async ({ page }, testInfo) => {
    await page.goto('/artigo/deus-existe');

    const formSection = page.locator('section[aria-labelledby="form-contato-article-heading"]');
    await formSection.scrollIntoViewIfNeeded();

    await expect(formSection.getByRole('heading', { name: 'Quer saber mais? Entre em contato hoje!' })).toBeVisible();
    await expect(formSection.getByLabel(/Telefone \(opcional\):/)).toBeVisible();

    await expectNoHorizontalOverflow(page);

    await formSection.screenshot({ path: testInfo.outputPath('contact-form-article-section.png') });
  });
});
