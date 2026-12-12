import { test, expect } from '@playwright/test'

const API = 'http://localhost:3000/api'
const EMAIL = 'admin@example.com'
const PASSWORD = 'Admin123!'

test('pos checkout: add to cart, pay, and receive receipt', async ({ page, request }) => {
  // Set up a product with stock via the API
  const login = await request.post(`${API}/auth/login`, { data: { email: EMAIL, password: PASSWORD } })
  expect(login.ok()).toBeTruthy()
  const { token } = await login.json()

  const branches = await (await request.get(`${API}/branches`, { headers: { Authorization: `Bearer ${token}` } })).json()
  const branchId = branches[0].id

  const sku = `E2EPOS-${Date.now()}`
  const name = `E2E POS ${Date.now()}`
  const created = await request.post(`${API}/products`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { name, sku, sellingPrice: 10, taxRate: 0 },
  })
  expect(created.ok()).toBeTruthy()
  const productId = (await created.json()).id

  await request.post(`${API}/inventory/movements`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { branchId, productId, type: 'stock_in', quantity: 10 },
  })

  try {
    // Sign in through the UI
    await page.goto('/login')
    await page.locator('#email').fill(EMAIL)
    await page.locator('#password').fill(PASSWORD)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page).toHaveTitle(/Dashboard/)

    // Go to the POS terminal
    await page.goto('/pos')
    await expect(page.getByRole('heading', { name: 'POS Terminal' })).toBeVisible()

    // Add the product to the cart by clicking its card
    await page.locator('button').filter({ hasText: sku }).click()
    await expect(page.getByText('Cart').first()).toBeVisible()

    // Open checkout and pay
    await page.getByRole('button', { name: 'Checkout' }).click()
    await page.waitForTimeout(600) // wait for payment methods to load

    await page.getByRole('button', { name: 'Add', exact: true }).click()
    await page.getByRole('button', { name: 'Complete sale' }).click()

    // Verify the receipt appears
    await expect(page.getByRole('heading', { name: 'Receipt' })).toBeVisible()
    await expect(page.getByRole('dialog').getByText(name)).toBeVisible()
  } finally {
    // A sold product is referenced by a SaleItem (Restrict) and cannot be
    // deleted; ignore the result and leave the sale as test data.
    await request.delete(`${API}/products/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }
})
