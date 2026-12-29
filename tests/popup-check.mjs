import { chromium } from 'playwright'

const BASE = process.env.BM_URL || 'http://127.0.0.1:5173'
const WIDTHS = [
  [360, 740],
  [390, 844],
  [1280, 720],
  [1440, 900],
  [1920, 1080]
]
const LANGS = ['en', 'ru']
const FAILS = []

function fail(msg) {
  FAILS.push(msg)
}

async function enterPlay(page, lang) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' })
  await page.click('#toMenu')
  if (lang === 'ru') await page.click('[data-lang="ru"]')
  await page.click('#newGameBtn')
  await page.fill('#nameInput', 'Chef')
  await page.click('#startBtn')
  await page.click('#introStartBtn')
  await page.waitForFunction(() => window.__bmQa)
}

async function inspect(page, tag) {
  await page.waitForTimeout(260)
  const report = await page.evaluate(() => {
    const scene = document.getElementById('scene')
    const box = scene.getBoundingClientRect()
    const pops = [...document.querySelectorAll('.popup')].filter((el) => !el.hidden)
    return pops.map((el) => {
      const rect = el.getBoundingClientRect()
      const words = [...el.querySelectorAll('.popup-word')]
      const letters = [...el.querySelectorAll('span')].filter((sp) => !sp.classList.contains('popup-word'))
      const groups = words.length ? words.map((word) => [...word.querySelectorAll('span')]) : [letters]
      const broken = groups.some((group) => {
        if (group.length < 2) return false
        const top = group[0].offsetTop
        return group.some((sp) => Math.abs(sp.offsetTop - top) > 1)
      })
      return {
        text: el.textContent,
        wrap: el.classList.contains('popup--wrap'),
        broken,
        overflow: rect.left < box.left - 1 || rect.right > box.right + 1 || rect.top < box.top - 1 || rect.bottom > box.bottom + 1,
        rect: { l: rect.left, r: rect.right, t: rect.top, b: rect.bottom },
        scene: { l: box.left, r: box.right, t: box.top, b: box.bottom }
      }
    })
  })
  if (!report.length) fail(tag + ' spawned no popup')
  for (const pop of report) {
    if (pop.broken) fail(tag + ' broke inside a word: ' + pop.text)
    if (pop.overflow) fail(tag + ' overflowed the scene: ' + pop.text + ' ' + JSON.stringify(pop.rect) + ' ' + JSON.stringify(pop.scene))
  }
}

async function shopCards(page, tag) {
  const info = await page.evaluate(() => {
    const shop = document.querySelector('.shop')
    const groups = [...document.querySelectorAll('.shop-group')]
    return {
      scroll: shop ? shop.scrollHeight - shop.clientHeight : 0,
      cards: groups.map((group) => {
        const list = group.querySelector('.shop-items')
        const card = list?.querySelector('.upgrade')
        if (!list || !card) return { ok: false }
        const lr = list.getBoundingClientRect()
        const cr = card.getBoundingClientRect()
        return { ok: cr.top >= lr.top - 1 && cr.bottom <= lr.bottom + 1, name: card.textContent?.slice(0, 24) }
      })
    }
  })
  if (info.scroll > 1) fail(tag + ' shop scrolled ' + info.scroll)
  for (const card of info.cards) {
    if (!card.ok) fail(tag + ' first shop card clipped ' + card.name)
  }
}

async function shopFit(page, tag) {
  await page.evaluate(() => {
    window.__bmQa.jump(6)
    window.__bmQa.grant(5000000)
  })
  await page.waitForTimeout(250)
  const level = await page.evaluate(() => window.__bmQa.level())
  if (level < 6) fail(tag + ' stayed on level ' + level)
  const modes = await page.evaluate(() => {
    const shop = document.querySelector('.shop')
    if (!shop) return { missing: true, items: [] }
    const panel = shop.getBoundingClientRect()
    return {
      missing: false,
      wide: shop.scrollWidth - shop.clientWidth,
      items: [...document.querySelectorAll('#buyToggle button')].map((node) => {
        const rect = node.getBoundingClientRect()
        return {
          text: (node.textContent || '').slice(0, 28),
          inside: rect.width > 0 && rect.height > 0 && rect.left >= panel.left - 1 && rect.right <= panel.right + 1 && rect.top >= panel.top - 1 && rect.bottom <= panel.bottom + 1
        }
      })
    }
  })
  if (modes.missing) fail(tag + ' missing shop')
  if (modes.wide > 1) fail(tag + ' shop overflowed sideways ' + modes.wide)
  if (modes.items.length !== 3) fail(tag + ' buy modes missing')
  for (const item of modes.items) {
    if (!item.inside) fail(tag + ' buy mode clipped ' + item.text)
  }
  const cards = page.locator('.upgrade')
  const count = await cards.count()
  if (count < 2) fail(tag + ' shop fit saw too few cards')
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i)
    await card.scrollIntoViewIfNeeded()
    const fit = await card.evaluate((node) => {
      const shop = document.querySelector('.shop')
      const panel = shop.getBoundingClientRect()
      const price = node.querySelector('.cost')
      const buy = node.querySelector('.up-buy')
      const check = (el) => {
        const rect = el.getBoundingClientRect()
        return rect.width > 0 && rect.height > 0 && rect.left >= panel.left - 1 && rect.right <= panel.right + 1 && rect.top >= panel.top - 1 && rect.bottom <= panel.bottom + 1
      }
      return { price: check(price), buy: check(buy), text: (price?.textContent || '').slice(0, 28) }
    })
    if (!fit.price || !fit.buy) fail(tag + ' shop card clipped ' + fit.text)
  }
}

const browser = await chromium.launch()
for (const [w, h] of WIDTHS) {
  for (const lang of LANGS) {
    const tag = w + ' ' + lang
    const page = await browser.newPage({ viewport: { width: w, height: h } })
    await enterPlay(page, lang)
    const samples = lang === 'ru'
      ? ['+12', '0 урона!', 'обед навсегда!', 'забот больше нет!', 'спасибо за участие!', '+12 Бан Ми', 'Выход удвоен!', 'Секретный рецепт паштета', 'Самовоспроизводящийся багет', 'Пункт галактического пира']
      : ['+12', '0 dmg!', 'forever lunch!', 'no more worries!', 'thanks for volunteering!', '+12 Banh Mi', 'Output doubled!', 'Secret pate recipe']
    for (const text of samples) {
      await page.evaluate((label) => {
        window.__bmQa.clearPopups()
        window.__bmQa.popup(label, false, 8, 40)
      }, text)
      await inspect(page, tag + ' left ' + text)
      await page.evaluate((label) => {
        window.__bmQa.clearPopups()
        window.__bmQa.popup(label, false)
      }, text)
      await inspect(page, tag + ' right ' + text)
    }
    for (const effect of [0, 1, 2]) {
      await page.evaluate((n) => {
        window.__bmQa.clearPopups()
        window.__bmQa.goldenPopup(n)
      }, effect)
      await inspect(page, tag + ' golden ' + effect)
      await page.evaluate((miss) => {
        window.__bmQa.clearPopups()
        window.__bmQa.goldenPopup(2)
        window.__bmQa.popup(miss, false, 8, 80)
      }, lang === 'ru' ? '0 урона!' : '0 dmg!')
      await inspect(page, tag + ' edge')
    }
    if (w === 1440 && h === 900) await shopCards(page, tag)
    if (w >= 1280) await shopFit(page, tag)
    await page.close()
  }
}
await browser.close()
if (FAILS.length) {
  for (const msg of FAILS) console.error(msg)
  process.exit(1)
}
console.log('popup checks passed')
