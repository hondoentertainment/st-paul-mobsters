import { test, expect } from '@playwright/test'

test.describe('St. Paul History', () => {
  test('home page loads with hero and main landmark', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByRole('heading', { name: /River city, capital, and Prohibition-era crossroads/ }),
    ).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
  })

  test('primary nav: Home → Search shows search heading', async ({ page }) => {
    await page.goto('/')
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Search', exact: true })
      .click()
    await expect(page).toHaveURL(/\/search$/)
    await expect(page.getByRole('heading', { name: 'Search the site' })).toBeVisible()
  })

  test('direct route smoke: /mobsters', async ({ page }) => {
    await page.goto('/mobsters')
    await expect(page).toHaveURL(/\/mobsters$/)
    await expect(page.getByRole('main')).toBeVisible()
  })

  test('direct route smoke: /timeline', async ({ page }) => {
    await page.goto('/timeline')
    await expect(page).toHaveURL(/\/timeline$/)
    await expect(page.getByRole('main')).toBeVisible()
  })

  test('search: typing shows results for a known term', async ({ page }) => {
    await page.goto('/search')
    await page.getByLabel('Search').fill('Volstead')
    await expect(
      page.getByRole('listitem').getByRole('link').filter({ hasText: /volstead/i }).first(),
    ).toBeVisible()
  })

  test('places: map pin selects its stop and filters narrow the tour', async ({ page }) => {
    await page.goto('/places')
    const stops = page.locator('.tour-stops > li')
    await expect(stops).toHaveCount(8)
    await page.getByRole('link', { name: /^Stop 7: Lincoln Court/ }).click()
    await expect(page.locator('#stop-lincoln-court')).toHaveClass(/is-selected/)
    await expect(page.locator('#stop-lincoln-court')).toBeInViewport()
    await page.getByRole('button', { name: 'Downtown walk' }).click()
    await expect(stops).toHaveCount(5)
    await expect(page.getByRole('link', { name: /^Stop 7:/ })).toHaveCount(0)
  })

  test('places: a source link lands on its bibliography entry', async ({ page }) => {
    await page.goto('/places')
    await page
      .locator('#stop-nina-clifford')
      .getByRole('link', { name: /Scholten/ })
      .click()
    await expect(page).toHaveURL(/\/sources#cite-mnopedia-nina-clifford$/)
    await expect(page.locator('#cite-mnopedia-nina-clifford')).toBeInViewport()
  })

  test('linked entries clear the header on a phone, and a broken link still opens', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    const gap = (selector: string) =>
      page.locator(selector).evaluate((target) => {
        const header = document.querySelector('.site-header')!.getBoundingClientRect()
        return Math.round(target.getBoundingClientRect().top - header.bottom)
      })
    await page.goto('/places')
    await page.getByRole('link', { name: /^Stop 7: Lincoln Court/ }).click()
    await expect.poll(() => gap('#stop-lincoln-court')).toBeGreaterThanOrEqual(0)
    await page.goto('/sources#cite-mnopedia-nina-clifford')
    await expect.poll(() => gap('#cite-mnopedia-nina-clifford')).toBeGreaterThanOrEqual(0)
    await page.goto('/places#100%')
    await expect(page.locator('#stop-nina-clifford')).toBeAttached()
  })

  test('no sideways scrolling on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    for (const path of ['/', '/places', '/timeline', '/mobsters', '/figures', '/sources']) {
      await page.goto(path)
      await expect(page.locator('h1').first()).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, path).toBeLessThanOrEqual(0)
    }
  })
})
