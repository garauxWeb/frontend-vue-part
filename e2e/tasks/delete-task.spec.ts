import { test, expect } from '@playwright/test'

test('eliminare una task', async ({ page }) => {
  test.setTimeout(90000);

  await page.goto('http://localhost:5173')

  // Login
  await page.fill('[data-testid="login-email"]', 'danredoros@yandex.com')
  await page.fill('[data-testid="login-password"]', 'password')
  await page.click('[data-testid="login-submit"]')
  await page.waitForURL('http://localhost:5173/')

  // Vai alla pagina pending tasks
  await page.goto('http://localhost:5173/tasks/pending')
  await page.waitForTimeout(2000)

  // Clicca il PRIMO bottone delete
  await page.locator('[data-testid="open-delete-modal"]').first().click()
  await page.waitForTimeout(1000)

  // Conferma eliminazione
  await page.click('[data-testid="confirm-delete-button"]')
  await page.waitForTimeout(2000)
})
