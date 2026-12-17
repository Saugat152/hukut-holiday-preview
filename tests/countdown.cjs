const {chromium} = require('playwright')
const assert = require('node:assert/strict')

;(async () => {
  const browser = await chromium.launch({channel:'msedge'})
  try {
    const page = await browser.newPage({timezoneId:'America/New_York'})
    await page.clock.setFixedTime(new Date('2026-12-31T18:14:58Z'))
    await page.route('**/*', route => route.request().resourceType()==='image'
      ? route.fulfill({status:204}) : route.continue())
    for (const width of [1440,390]) {
      await page.setViewportSize({width,height:844})
      await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'})
      const banner = page.locator('.year-countdown')
      await banner.waitFor()
      await page.keyboard.press('Escape')
      assert.ok(await banner.evaluate(el => el.previousElementSibling.querySelector('.embla') !== null))
      assert.deepEqual(await banner.locator('strong').allTextContents(),['00','00','00','02'])
      assert.equal(await banner.locator('a').getAttribute('href'),'/stock-clearance')
    }
    await page.clock.setFixedTime(new Date('2026-12-31T18:15:00Z'))
    await page.locator('.year-cheers').waitFor({timeout:5000})
    assert.equal(await page.locator('.year-clock').count(),0)
    await page.locator('.theme-switch').click()
    await page.locator('.year-countdown').waitFor({state:'detached'})
    console.log('Countdown placement, Nepal rollover and theme switch passed.')
  } finally {
    await browser.close()
  }
})()
