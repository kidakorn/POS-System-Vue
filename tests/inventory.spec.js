import { test, expect } from '@playwright/test'

const API = 'http://localhost:3000/api'
const EMAIL = 'admin@example.com'
const PASSWORD = 'Admin123!'

test('inventory smoke: adjust stock updates balance and movements', async ({ page, request }) => {
  // Set up a unique product via the API
  const login = await request.post(`${API}/auth/login`, { data: { email: EMAIL, password: PASSWORD } })
  expect(login.ok()).toBeTruthy()
  const { token } = await login.json()

  const sku = `E2E-${Date.now()}`
  const name = 'E2E Smoke Product'
  const created = await request.post(`${API}/products`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { name, sku, sellingPrice: 10 },
  })
  expect(created.ok()).toBeTruthy()
  const productId = (await created.json()).id

  try {
    // Sign in through the UI
    await page.goto('/login')
    await page.locator('#email').fill(EMAIL)
    await page.locator('#password').fill(PASSWORD)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page).toHaveTitle(/Dashboard/)

    // Navigate to Inventory
    await page.goto('/inventory')
    await expect(page.getByRole('heading', { name: 'Inventory' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Adjust stock' })).toBeVisible()

    // Adjust stock: stock-in 5 for the new product
    await page.getByRole('button', { name: 'Adjust stock' }).click()
    await page.locator('[data-slot="select-trigger"]').filter({ hasText: 'Select product' }).click()
    await page.locator('[data-slot="select-item"]').filter({ hasText: name }).click()
    await page.locator('#quantity').fill('5')
    await page.getByRole('button', { name: 'Save' }).click()

    // Verify the balance table shows the product
    await expect(page.getByText('Stock updated')).toBeVisible()
    await expect(page.locator('tbody').getByText(name)).toBeVisible()

    // Verify the movement is recorded
    await page.getByRole('button', { name: 'Movements' }).click()
    await expect(page.locator('tbody').getByText('Stock in').first()).toBeVisible()
  } finally {
    await request.delete(`${API}/products/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }
})
