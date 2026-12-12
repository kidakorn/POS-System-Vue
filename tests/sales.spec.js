import { test, expect } from '@playwright/test'

const API = 'http://localhost:3000/api'
const EMAIL = 'admin@example.com'
const PASSWORD = 'Admin123!'

test('sales: list sales and cancel a sale', async ({ page, request }) => {
  // Set up a product + sale via the API
  const login = await request.post(`${API}/auth/login`, { data: { email: EMAIL, password: PASSWORD } })
  const { token } = await login.json()
  const branchId = (await (await request.get(`${API}/branches`, { headers: { Authorization: `Bearer ${token}` } })).json())[0].id
  const cash = (await (await request.get(`${API}/payment-methods`, { headers: { Authorization: `Bearer ${token}` } })).json()).find((m) => m.type === 'cash')

  const sku = `E2ESALE-${Date.now()}`
  const product = await request.post(`${API}/products`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { name: 'E2E Sale Product', sku, sellingPrice: 10, taxRate: 0 },
  })
  const productId = (await product.json()).id
  await request.post(`${API}/inventory/movements`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { branchId, productId, type: 'stock_in', quantity: 5 },
  })
  const saleRes = await request.post(`${API}/sales`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { branchId, items: [{ productId, quantity: 1 }], payments: [{ paymentMethodId: cash.id, amount: 10 }] },
  })
  const sale = await saleRes.json()

  try {
    await page.goto('/login')
    await page.locator('#email').fill(EMAIL)
    await page.locator('#password').fill(PASSWORD)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page).toHaveTitle(/Dashboard/)

    await page.goto('/sales')
    await expect(page.getByRole('heading', { name: 'Sales' })).toBeVisible()

    // the sale should appear in the table
    const row = page.locator('tbody tr').filter({ hasText: sale.saleNumber })
    await expect(row).toBeVisible()

    // view the sale detail (should show items + totals, not NaN)
    await row.getByRole('button').first().click()
    await page.getByRole('menuitem', { name: 'View / Reprint' }).click()
    await expect(page.getByRole('heading', { name: 'Receipt' })).toBeVisible()
    await expect(page.getByRole('dialog').getByText('E2E Sale Product')).toBeVisible()
    await expect(page.getByRole('dialog').getByText('NaN')).toHaveCount(0)
    await page.getByRole('button', { name: 'Close' }).first().click()

    // cancel it via the row menu + confirm dialog
    await row.getByRole('button').first().click()
    await page.getByRole('menuitem', { name: 'Cancel sale' }).click()
    await page.getByRole('button', { name: 'Cancel sale' }).click()

    // the row status should become Cancelled
    await expect(row.getByText('Cancelled')).toBeVisible()
  } finally {
    // Sold/cancelled products are referenced by SaleItem (Restrict) and cannot be deleted.
    await request.delete(`${API}/products/${productId}`, { headers: { Authorization: `Bearer ${token}` } })
  }
})
