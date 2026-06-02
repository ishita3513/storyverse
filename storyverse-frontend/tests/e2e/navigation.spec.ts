import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test('home page loads and shows Storyverse branding', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('Storyverse')).toBeVisible()
  })

  test('navbar shows Sign in and Get started when not logged in', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('Sign in')).toBeVisible()
    await expect(page.getByText('Get started')).toBeVisible()
  })

  test('clicking Browse navigates to /series', async ({ page }) => {
    await page.goto('/')
    await page.getByText('Browse').click()
    await expect(page).toHaveURL('/series')
    await expect(page.getByRole('heading', { name: 'Browse' })).toBeVisible()
  })

  test('/series shows sort tabs', async ({ page }) => {
    await page.goto('/series')
    await expect(page.getByRole('button', { name: 'Trending' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Latest' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Top Rated' })).toBeVisible()
  })

  test('clicking Storyverse logo navigates to home', async ({ page }) => {
    await page.goto('/series')
    await page.getByRole('link', { name: 'Storyverse' }).click()
    await expect(page).toHaveURL('/')
  })
})
