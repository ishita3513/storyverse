import { test, expect } from '@playwright/test'

test.describe('Auth — Login page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('shows login form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible()
    await expect(page.getByPlaceholder('••••••••')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
  })

  test('shows link to signup page', async ({ page }) => {
    await page.getByText('Sign up').click()
    await expect(page).toHaveURL('/signup')
  })

  test('shows error on failed login', async ({ page }) => {
    await page.getByPlaceholder('you@example.com').fill('bad@example.com')
    await page.getByPlaceholder('••••••••').fill('wrongpassword')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.locator('.text-red-400')).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Auth — Signup page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/signup')
  })

  test('shows signup form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Create account' })).toBeVisible()
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible()
    await expect(page.getByPlaceholder('coolreader')).toBeVisible()
    await expect(page.getByPlaceholder('At least 8 characters')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Create account' })).toBeVisible()
  })

  test('shows link back to login', async ({ page }) => {
    await page.getByText('Sign in').click()
    await expect(page).toHaveURL('/login')
  })
})
