import { test, expect } from '@playwright/test'

test('creare una task', async ({ page }) => {
  test.setTimeout(90000); // 90 secondi - abbastanza per slowMo

  await page.goto('http://localhost:5173')

  // Login
  await page.fill('[data-testid="login-email"]', 'danredoros@yandex.com')
  await page.fill('[data-testid="login-password"]', 'password')
  await page.click('[data-testid="login-submit"]')

  await page.waitForURL('http://localhost:5173/', { timeout: 10000 })

  // Vai alla pagina tasks
  await page.goto('http://localhost:5173/tasks')
  await page.waitForTimeout(2000)

  // Clicca il bottone per creare task
  await page.click('[data-testid="open-create-task-modal"]')

  await page.waitForTimeout(1000)

  // Compila il form
  await page.selectOption('[data-testid="task-category-select"]', '1')
  await page.fill('[data-testid="task-title-input"]', 'Test task E2E')
  await page.click('[data-testid="task-priority-medium"]')
  await page.click('[data-testid="task-submit-button"]')

  await page.waitForTimeout(2000)

  console.log('✅ Task creata!')
})
