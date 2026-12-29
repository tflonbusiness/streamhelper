import { expect, test } from '@playwright/test'

const session = {
  id: 2,
  accountId: 1,
  title: 'Вечерний розыгрыш',
  status: 'live',
  keyword: '!go',
  combineMode: 'highest',
  isAcceptingParticipants: true,
  createdAt: '2026-10-10T12:00:00Z',
  createdByName: 'streamer',
  roleSettings: Object.fromEntries(
    ['viewer', 'paid_subscriber', 'vip', 'moderator', 'og'].map(role => [
      role, { enabled: true, weight: 1 },
    ]),
  ),
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('caz-locale', 'ru'))
  await page.route('**/auth/me', route => route.fulfill({ json: {
    user: {
      id: 1, accountId: 1, accountUcid: 'test-channel', name: 'streamer', role: 'owner',
      subscription: { status: 'active', hasAccess: true, planTier: 'pro' },
    },
  } }))
  await page.route('**/auth/me/module-favorites', route => route.fulfill({ json: { moduleIds: [] } }))
  await page.route('**/accounts/1/kick/channel', route => route.fulfill({ status: 404 }))
  const record = { ...session }
  await page.route('**/accounts/1/chat-rolls**', route => {
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/participants')) {
      return route.fulfill({ json: { participants: [{
        id: 1, displayName: 'northwave', isEligibleForRoll: true,
        roleIds: ['viewer', 'vip'], joinedAt: session.createdAt,
      }] } })
    }
    if (path.endsWith('/wins')) return route.fulfill({ json: { wins: [] } })
    if (path.endsWith('/2')) {
      if (route.request().method() === 'PATCH') {
        Object.assign(record,route.request().postDataJSON())
      }
      return route.fulfill({ json: record })
    }
    return route.fulfill({ json: { records: [session], total: 1, page: 1, limit: 10 } })
  })
})

test('Chat Roll confirms inline edits, syncs preferences, handles conflicts and asks before reset',async({page})=>{
  const patches:Record<string,unknown>[]=[]
  let current={...session,settingsVersion:1,presentation:{compact:false}}
  let collision=false
  await page.route('**/accounts/1/kick/chat/**',r=>r.fulfill({json:{messages:[],slug:'streamer'}}))
  await page.route('**/accounts/1/chat-rolls/2',r=>{
    if(r.request().method()==='PATCH'){
      const change=r.request().postDataJSON()
      patches.push(change)
      if(collision){collision=false;current={...current,keyword:'remote',settingsVersion:current.settingsVersion+1}
        return r.fulfill({status:409,json:{message:'SETTINGS_CONFLICT'}})}
      current={...current,keyword:change.reset_settings?'!roll':change.keyword??current.keyword,
        presentation:change.reset_settings?{compact:false}:change.presentation??current.presentation,settingsVersion:current.settingsVersion+1}
    }
    return r.fulfill({json:current})
  })
  await page.goto('/modules/chat-roll/2')
  const word=page.locator('.cr-word input')
  await word.fill('   ')
  await word.press('Enter')
  await expect(word).toHaveAttribute('aria-invalid','true')
  await word.press('Escape')
  await expect(word).toHaveValue('!go')
  expect(patches).toHaveLength(0)
  await word.fill('  !join  ')
  await word.press('Enter')
  await expect(word).toHaveValue('!join')
  await expect(page.locator('.cr-word')).toHaveAttribute('data-saved','true')
  expect(patches[0]).toEqual({keyword:'!join',settings_version:1})
  const compact=page.getByRole('button',{name:'Компактный список'})
  await compact.click()
  await expect.poll(()=>current.presentation.compact).toBe(true)
  await page.reload()
  await expect(word).toHaveValue('!join')
  await expect(compact).toHaveAttribute('aria-pressed','true')
  collision=true
  await compact.click()
  await page.getByRole('button',{name:'Настройки',exact:true}).click()
  const drawer=page.getByRole('dialog',{name:'Настройки'})
  await expect(drawer.getByRole('status')).toContainText('другом устройстве')
  await drawer.getByText('Загрузить сохранённые').click()
  await expect(word).toHaveValue('remote')
  const reset=drawer.getByRole('button',{name:'Сбросить',exact:true})
  await reset.click()
  await page.getByRole('button',{name:'Отмена'}).click()
  expect(current.keyword).toBe('remote')
  await reset.click()
  await page.getByRole('dialog',{name:'Сбросить настройки?'}).getByRole('button',{name:'Сбросить',exact:true}).click()
  await expect(word).toHaveValue('!roll')
  await drawer.getByRole('button',{name:'Готово'}).click()
  await expect(compact).toHaveAttribute('aria-pressed','false')
})


test('Chat Roll draws a group in one request and switches between individual responses',async({page})=>{
  const participants=Array.from({length:6},(_,i)=>({id:i+1,displayName:'player'+i,providerUserId:String(i+1),roleIds:['viewer'],isEligibleForRoll:true,joinedAt:session.createdAt}))
  const counts:number[]=[]
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.route('**/accounts/1/kick/chat/**',r=>r.fulfill({json:{messages:[],slug:'streamer'}}))
  await page.route('**/accounts/1/chat-rolls/2/participants',r=>r.fulfill({json:{participants}}))
  await page.route('**/accounts/1/chat-rolls/2/roll',r=>{
    const {count}=r.request().postDataJSON()
    counts.push(count)
    const wins=participants.slice(0,count).map((p,i)=>({id:i+1,chatRollId:2,participantId:p.id,displayName:p.displayName,responseStatus:i?'confirmed':'no_response',createdAt:session.createdAt}))
    return r.fulfill({json:{wins}})
  })
  await page.goto('/modules/chat-roll/2')
  const slider=page.getByRole('slider',{name:'Победителей'})
  const input=page.getByRole('spinbutton',{name:'Победителей'})
  await slider.press('ArrowRight')
  await expect(input).toHaveValue('2')
  await input.fill('99')
  await input.press('Enter')
  await expect(slider).toHaveValue('6')
  await input.fill('3')
  await input.press('Enter')
  await expect(slider).toHaveValue('3')
  await page.getByRole('button',{name:'Выбрать победителей'}).click()
  await expect(page.locator('.cr-group button')).toHaveCount(3)
  expect(counts).toEqual([3])
  await expect(page.locator('.cr-presence')).toHaveText('Нет ответа')
  await page.getByRole('button',{name:/player1/}).click()
  await expect(page.locator('.cr-winner h2')).toHaveText('player1')
  await expect(page.locator('.cr-presence')).toHaveText('Подтверждён')
  await page.getByRole('button',{name:'Закрыть',exact:true}).click()
  await page.reload()
  await expect(input).toHaveValue('3')
})

test('Chat Roll stops every reel on the ordered server result and skips the whole batch', async ({page})=>{
  const participants=Array.from({length:8},(_,i)=>({id:i+1,displayName:'viewer_'+i,roleIds:['viewer'],isEligibleForRoll:true,joinedAt:session.createdAt}))
  const chosen=[5,2,7,0,3]
  let calls=0
  await page.route('**/accounts/1/kick/chat/**',r=>r.fulfill({json:{messages:[],slug:'streamer'}}))
  await page.route('**/accounts/1/chat-rolls/2/participants',r=>r.fulfill({json:{participants}}))
  await page.route('**/accounts/1/chat-rolls/2/roll',r=>{
    calls++
    const wins=chosen.map((n,i)=>({id:calls*10+i,chatRollId:2,participantId:participants[n].id,displayName:participants[n].displayName,responseStatus:'not_required',createdAt:session.createdAt}))
    return r.fulfill({json:{wins}})
  })
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.setViewportSize({width:390,height:844})
  await page.goto('/modules/chat-roll/2')
  await page.locator('#cr-count-number').fill('5')
  await page.locator('.cr-pick').click()
  const lanes=page.locator('.cr-lane')
  await expect(lanes).toHaveCount(5)
  await expect(lanes.last()).toBeInViewport({ratio:0.99})
  await expect(lanes.first()).toHaveAttribute('data-locked','true')
  await expect(lanes.last()).toHaveAttribute('data-locked','false')
  await expect.poll(()=>lanes.last().getAttribute('data-locked'),{intervals:[80]}).toBe('true')
  const names=chosen.map(n=>participants[n].displayName)
  expect(await lanes.evaluateAll(rows=>rows.map(row=>{
    const slot=row.querySelector('.cr-slot')!
    const name=slot.querySelector('.cr-slot-name:last-child')!
    return Math.abs(name.getBoundingClientRect().top-slot.getBoundingClientRect().top)<1?name.querySelector('bdi')!.textContent:null
  }))).toEqual(names)
  await expect(page.locator('.cr-group bdi')).toHaveText(names)
  expect(calls).toBe(1)
  await page.getByRole('button',{name:'Ещё 5'}).click()
  await page.getByRole('button',{name:'Пропустить'}).click()
  await expect(page.locator('.cr-group bdi')).toHaveText(names)
  expect(calls).toBe(2)
})

test('Chat Roll virtualizes over 10k viewers and shows only the returned winner, including skip and reroll',async({page})=>{
  const participants=Array.from({length:10003},(_,index)=>({id:index+1,displayName:'viewer_'+index,providerUserId:String(index+1),roleIds:index===10002?['vip']:['viewer'],joinedAt:session.createdAt,isEligibleForRoll:true}))
  let requests=0
  await page.route('**/accounts/1/kick/chat/**',r=>r.fulfill({json:{slug:'streamer',messages:r.request().url().endsWith('sender=10003')?[{id:'one',senderId:'10003',content:'Ответ зрителя',receivedAt:session.createdAt}]:[]}}))
  await page.route('**/accounts/1/chat-rolls/2/participants',r=>r.fulfill({json:{participants}}))
  await page.route('**/accounts/1/chat-rolls/2/roll',async r=>{
    requests++
    const participant=participants[participants.length-requests]
    await r.fulfill({json:{id:requests,chatRollId:2,participantId:participant.id,displayName:participant.displayName,createdAt:session.createdAt,responseStatus:'confirmed'}})
  })
  await page.goto('/modules/chat-roll/2')
  const rows=page.locator('.cr-row')
  await expect(rows.first()).toBeVisible()
  expect(await rows.count()).toBeLessThan(60)
  await page.locator('.cr-rows').first().evaluate(el=>el.scrollTop=el.scrollHeight)
  await expect(page.getByText('viewer_10002',{exact:true})).toBeInViewport()
  await page.getByRole('searchbox').fill('viewer_10002')
  await expect(rows).toHaveCount(1)
  await page.getByRole('searchbox').clear()
  const pick=page.locator('.cr-pick')
  await pick.evaluate((el:HTMLButtonElement)=>{el.click();el.click()})
  await page.getByRole('button',{name:'Пропустить'}).click()
  const name=page.locator('.cr-winner h2')
  await expect(name).toHaveText('viewer_10002')
  expect(requests).toBe(1)
  await page.getByRole('button',{name:'Сообщения',exact:true}).click()
  await expect(page.getByText('Ответ зрителя')).toBeVisible()
  await page.getByRole('button',{name:'Выбрать ещё'}).click()
  await expect(page.locator('.cr-reel')).toBeVisible()
  await expect(name).toHaveText('viewer_10001',{timeout:6100})
  await page.keyboard.press('Escape')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width:320,height:680})
  await pick.click()
  await expect(name).toHaveText('viewer_10000',{timeout:1700})
  await expect(page.locator('.cr-reel')).toHaveCount(0)
  expect(requests).toBe(3)
  await page.getByRole('button',{name:'Закрыть',exact:true}).click()
  await expect(name).not.toBeVisible()
})

test('catalog distinguishes widgets and carries the accent into Chat Roll', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/modules')
  const section = page.getByRole('region', { name: 'Доступные виджеты' })
  const links = section.getByRole('link')
  await expect(links).toHaveCount(6)
  const cards = await links.evaluateAll(items => items.map(item => {
    const title = item.querySelector('h3')!
    const description = item.querySelector('p')!
    return {
      title: title.textContent,
      top: Math.round(title.getBoundingClientRect().top),
      accent: getComputedStyle(title).color,
      description: getComputedStyle(description).color,
    }
  }))
  expect(new Set(cards.map(card => card.accent)).size).toBe(cards.length)
  expect(new Set(cards.map(card => card.top)).size).toBe(2)
  expect(cards.every(card => card.description !== card.accent)).toBe(true)

  await section.getByRole('link', { name: /Chat Roll/ }).click()
  const heading = page.getByRole('heading', { name: 'Chat Roll', level: 1 })
  const chat = cards.find(card => card.title === 'Chat Roll')!
  await expect(heading).toHaveCSS('color', chat.accent)
  await expect(page.getByText(session.title, { exact: true })).toBeVisible()
  const meta = page.getByText(/streamer ·/)
  await expect(meta).toBeVisible()
  await expect(meta).not.toHaveCSS('color', chat.description)
})

test('mobile navigation preserves full labels and restores keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/modules/chat-roll')
  const title = page.getByText(session.title, { exact: true })
  await expect(title).toBeVisible()
  expect(await title.evaluate(el => el.clientWidth >= el.scrollWidth)).toBe(true)
  const menu = page.getByRole('button', { name: 'Развернуть меню' })
  await menu.press('Enter')
  const support = page.getByText('Поддержка', { exact: true })
  await expect(support).toBeVisible()
  expect(await support.evaluate(el => el.clientWidth >= el.scrollWidth)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
})

test('session filters fit a narrow phone and switch the history with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.route('**/accounts/1/chat-rolls?**', route => {
    const filter = new URL(route.request().url()).searchParams.get('archived')
    const archived = { ...session, id: 3, title: 'Прошлый эфир', status: 'archived' }
    const records = filter === 'all' ? [session, archived] : filter === 'true' ? [archived] : [session]
    return route.fulfill({ json: { records, total: records.length, page: 1, limit: 10 } })
  })
  await page.goto('/modules/chat-roll')
  const live = page.getByText(session.title, { exact: true })
  const archived = page.getByText('Прошлый эфир', { exact: true })
  const filters = page.getByRole('group', { name: 'Показать' })
  await expect(live).toBeVisible()
  expect(await filters.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  const archive = filters.getByRole('button', { name: 'В архиве' })
  await archive.press('Enter')
  await expect(archive).toHaveAttribute('aria-pressed', 'true')
  await expect(archived).toBeVisible()
  await expect(live).toHaveCount(0)
  await filters.getByRole('button', { name: 'Все' }).click()
  await expect(live).toBeVisible()
  await expect(archived).toBeVisible()
  await filters.getByRole('button', { name: 'Активные' }).click()
  await expect(archived).toHaveCount(0)
  await expect(live).toBeVisible()
})

test('Chat Roll renders native chat and keeps drafts when the drawer closes', async ({ page }) => {
  const messages = Array.from({ length: 60 }, (_, i) => ({
    id: String(i), senderName: 'viewer' + i, receivedAt: session.createdAt,
    content: i === 59 ? '  !GO ' : 'Привет всем!',
  }))
  await page.route('**/accounts/1/kick/chat/**', route => route.fulfill({ json: {
    slug: 'streamer', isMock: false, messages,
  } }))
  await page.goto('/modules/chat-roll/2')
  const feed = page.getByRole('log', { name: 'Чат Kick' })
  await expect(page.locator('iframe[src*="kick.com"]')).toHaveCount(0)
  await expect(feed.locator('mark')).toHaveText('!GO')
  await expect(feed.getByText('viewer59')).toBeInViewport()
  await feed.evaluate(el => { el.scrollTop = 0 })
  const latest = page.getByRole('button', { name: 'К новым сообщениям' })
  await expect(latest).toBeVisible()
  messages.push({ ...messages[59], id: '60', senderName: 'newcomer', content: 'А когда следующий розыгрыш?' })
  await expect(feed.getByText('newcomer')).toBeAttached()
  await expect(feed.getByText('viewer0', { exact: true })).toBeInViewport()
  await latest.click()
  await expect(feed.getByText('newcomer')).toBeInViewport()
  await page.getByRole('button', { name: 'Свернуть панель чата Kick' }).click()
  await expect(feed).toHaveCount(0)
  await page.getByRole('button', { name: 'Развернуть панель чата Kick' }).click()
  await expect(feed).toBeVisible()
  const open = page.getByRole('button', { name: 'Настройки', exact: true })
  const drawer = page.getByRole('dialog', { name: 'Настройки' })
  const keyword = drawer.getByRole('textbox', { name: 'Ключевое слово' })
  await expect(drawer).toHaveCount(0)
  await open.click()
  await keyword.fill('!join')
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
  await open.click()
  await expect(keyword).toHaveValue('!join')
  const save = drawer.locator('button.MuiButton-contained')
  await expect(save).toBeEnabled()
  for (const width of [1280, 1440, 1536, 1920, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(save).toBeInViewport({ ratio: 0.99 })
    expect(await drawer.evaluate(el => el.clientWidth >= el.scrollWidth)).toBe(true)
  }
  await drawer.getByRole('button', { name: 'Закрыть' }).click()
  await expect(drawer).toHaveCount(0)
  await expect(latest).toHaveCount(0)
  await expect.poll(() => feed.evaluate(el => el.scrollHeight - el.scrollTop - el.clientHeight)).toBeLessThan(2)
  await page.getByRole('tab', {name:'Участники'}).click()
  const name = page.getByText('northwave', { exact: true })
  await expect(name).toBeVisible()
  expect(await name.evaluate(el => el.clientWidth >= el.scrollWidth)).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await open.click()
  await save.click()
  await expect(drawer).toHaveCount(0)
  await expect(page.getByRole('textbox',{name:'Ключевое слово'})).toHaveValue('!join')
  await expect(feed.locator('mark')).toHaveCount(0)
})

test('Chat Roll distinguishes a disconnected channel, errors and an empty test chat', async ({ page }) => {
  let status = 404
  await page.route('**/accounts/1/kick/chat/**', route => route.fulfill({
    status, json: { slug: 'test', isMock: true, messages: [] },
  }))
  await page.goto('/modules/chat-roll/2')
  await expect(page.getByText(/Подключите канал Kick на главной/)).toBeVisible()
  status = 503
  await page.getByRole('button', { name: 'Повторить' }).click()
  await expect(page.getByText('Не удалось загрузить чат.')).toBeVisible()
  status = 200
  await page.getByRole('button', { name: 'Повторить' }).click()
  await expect(page.getByText(/Тестовый канал\./)).toBeVisible()
})

test('music settings switch services and keep the new input hint after reload', async ({ page }) => {
  let musicProvider = 'youtube'
  const settings = () => ({
    musicProvider, volume: 80, showVideo: false, overlayWidth: 640, overlayHeight: 360,
    audioOverlayWidth: 400, maxViewerTrackDurationSeconds: 600, kickRewardIds: [],
    backupCutover: 'immediate', viewerPlaylistsEnabled: false, maxPlaylistTracks: 10,
  })
  await page.route('**/accounts/1/media-interactive/**', route => {
    const req = route.request()
    const path = new URL(req.url()).pathname
    if (path.endsWith('/kick-rewards')) return route.fulfill({ json: [] })
    if (path.endsWith('/settings')) {
      if (req.method() === 'PATCH') musicProvider = req.postDataJSON().music_provider
      return route.fulfill({ json: settings() })
    }
    if (path.endsWith('/queue')) return route.fulfill({ json: {
      items: [], playback: { nowPlaying: null, settings: settings() },
    } })
    if (path.endsWith('/staff-enqueue')) {
      return route.fulfill({ json: { items: [{
        id: 21, title: req.postDataJSON().url, provider: musicProvider, trackId: 'pending',
        trackUrl: 'https://music.yandex.ru/search?text=Song', status: 'pending',
      }] } })
    }
    return route.fulfill({ json: { items: [], rewards: [], dailySeries: [], burnedTotal: 0, orderCount: 0 } })
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/modules/media-interactive')
  const settingsButton = page.getByRole('button', { name: 'Настройки плеера и оверлея' })
  await settingsButton.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('button', { name: 'YouTube' })).toHaveAttribute('aria-pressed', 'true')
  await dialog.getByRole('button', { name: 'Яндекс Музыка' }).click()
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await dialog.getByRole('button', { name: 'Сохранить' }).click()
  await expect(page.getByText('Яндекс Музыка · Название или ссылка на один трек')).toBeVisible()
  expect(musicProvider).toBe('yandex')
  await page.reload()
  await expect(page.getByText('Плейлисты зрителей')).toHaveCount(0)
  await settingsButton.click()
  await expect(dialog.getByRole('button', { name: 'Яндекс Музыка' })).toHaveAttribute('aria-pressed', 'true')
  await dialog.getByRole('button', { name: 'Отмена' }).click()
  const field = page.getByLabel('Название или ссылка')
  await field.fill('Song')
  await field.press('Enter')
  await expect(dialog.getByRole('link', { name: /Яндекс Музыка/ })).toHaveAttribute('href', /search\?text=Song/)
})

test('Yandex overlay plays and completes only the current request', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'obsstudio', {value: {}}))
  const posts: unknown[] = []
  const ucid = '00000000-0000-4000-8000-000000000001'
  await page.route('https://music.yandex.ru/iframe/**', route => route.fulfill({
    contentType: 'text/html',
    body: `<script>
      function emit(type, status) {
        parent.postMessage({ source: 'YANDEX_MUSIC', type, payload: { status } }, '*')
      }
      addEventListener('message', e => {
        if (e.data.type === 'PLAY_SOURCE') {
          emit('STATE', 'PLAYING')
          emit('STATE', 'ENDED')
          emit('STATE', 'STOPPED')
        }
      })
      emit('READY')
    </script>`,
  }))
  await page.route('**/media-interactive/widget/' + ucid + '**', route => {
    if (route.request().isNavigationRequest()) return route.continue()
    if (route.request().method() === 'POST') {
      posts.push(route.request().postDataJSON())
      return route.fulfill({ json: { ok: true } })
    }
    expect(route.request().headers()['x-streamhelper-overlay']).toBe('obs')
    return route.fulfill({ json: {
      status: 'active', settings: { volume: 80, showVideo: false, audioOverlayWidth: 400 },
      playback: { paused: false, nowPlaying: posts.length ? null : {
        id: 42, provider: 'yandex', trackId: '123', title: 'Test',
        trackUrl: 'https://music.yandex.ru/album/1/track/123', youtubeVideoId: '',
      } },
    } })
  })
  await page.goto('/modules/media-interactive/widget/' + ucid)
  await expect.poll(() => posts).toEqual([{ itemId: 42, failed: false, provider: 'yandex' }])
  await expect(page.locator('iframe')).toHaveCount(0)
})

test('OBS recovers an unavailable Yandex track in place without completing the request', async ({ page }) => {
  const ucid = '00000000-0000-4000-8000-000000000001'
  const events: string[] = []
  await page.setViewportSize({ width: 400, height: 70 })
  await page.route('https://music.yandex.ru/iframe/**', route => route.fulfill({
    contentType: 'text/html',
    body: `<script>
      parent.postMessage({ source: 'YANDEX_MUSIC', type: 'ERROR', payload: { code: 'UNAVAILABLE' } }, '*')
    </script>`,
  }))
  await page.route('https://www.youtube.com/iframe_api', route => route.fulfill({
    contentType: 'application/javascript',
    body: `window.YT = { Player: class {
      constructor(el, opts) { this.el = el; setTimeout(opts.events.onReady, 0) }
      setVolume() {} setSize() {} unMute() {} destroy() {}
      loadVideoById(id) { document.title = 'playing ' + id }
      getPlayerState() { return 1 }
    } }; window.onYouTubeIframeAPIReady()`,
  }))
  await page.route('**/media-interactive/widget/' + ucid + '**', route => {
    const req = route.request()
    if (req.isNavigationRequest()) return route.continue()
    if (req.method() === 'POST') {
      events.push(new URL(req.url()).pathname.split('/').pop() + '/' + req.postDataJSON().itemId)
      return route.fulfill({ json: { status: 'switched' } })
    }
    return route.fulfill({ json: {
      status: 'active', settings: { volume: 80, showVideo: false, audioOverlayWidth: 400 },
      playback: { paused: false, nowPlaying: {
        id: 22, title: 'Test song', requesterNick: 'listener', durationSeconds: 180,
        provider: events.length ? 'youtube' : 'yandex', trackId: '123',
        trackUrl: 'https://music.yandex.ru/track/123', youtubeVideoId: events.length ? 'abcdefghijk' : '',
      } },
    } })
  })
  await page.goto('/modules/media-interactive/widget/' + ucid)
  await expect(page).toHaveTitle('playing abcdefghijk')
  expect(events).toEqual(['unavailable/22'])
})

test('Chat Roll confirms destructive actions, filters and returns keyboard focus', async ({page}) => {
  const calls: string[] = []
  await page.route('**/accounts/1/kick/chat/**',route => route.fulfill({ json: {
    slug:'test', messages:[{id:'m1',senderName:'viewer',senderId:'123',content:'!go',receivedAt:new Date().toISOString()}],
  }}))
  await page.route('**/accounts/1/chat-rolls/2/participants', route => {
    if(route.request().method()==='DELETE') calls.push('clear')
    return route.fulfill({ json: { participants: [{ id:1,displayName:'northwave',providerUserId:'123',roleIds:['vip'],joinedAt:session.createdAt }] } })
  })
  await page.route('**/accounts/1/chat-rolls/2/wins',route=>route.fulfill({json:{wins:[{
    id:5, participantId:1,displayName:'northwave',responseStatus:'confirmed',createdAt:session.createdAt,
  }]}}))
  await page.goto('/modules/chat-roll/2')
  await expect(page.getByText('Сообщения поступают')).toBeVisible()
  await expect(page.getByRole('log').getByText('Победитель',{exact:true})).toBeVisible()
  const divider = page.getByRole('separator', { name: 'Чат' })
  await divider.press('ArrowRight')
  await expect(divider).toHaveAttribute('aria-valuenow','35')
  const hide = page.getByRole('button',{name:'Свернуть панель чата Kick'})
  const show = page.getByRole('button',{name:'Развернуть панель чата Kick'})
  await hide.press('Enter')
  await expect(show).toBeFocused()
  await show.press('Enter')
  await expect(hide).toBeFocused()
  const search = page.getByRole('searchbox')
  await search.fill('test')
  await expect(page.getByText(/Никого не нашли/)).toBeVisible()
  await search.fill('NORTH')
  await expect(page.getByText(/Никого не нашли/)).toHaveCount(0)
  const compact = page.getByRole('button',{name:'Компактный список'})
  await compact.click()
  await expect(compact).toHaveAttribute('aria-pressed','true')
  const clear = page.getByRole('button',{name:/Очистить все · Участники/})
  await clear.click()
  await expect(page.getByRole('dialog')).toContainText('Участники (1)')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(calls).toHaveLength(0)
  await clear.click()
  await page.getByRole('dialog').getByRole('button',{name:'Очистить все'}).click()
  await expect.poll(()=>calls.length).toBe(1)
})

test('Dashboard links to live sessions from the home page', async({page})=>{
  await page.route('**/accounts/1/live-sessions',r=>r.fulfill({json:[{module:'chat-roll',id:'2',title:session.title}]}))
  await page.goto('/dashboard')
  await page.getByRole('link',{name:/Вечерний розыгрыш/}).click()
  await expect(page).toHaveURL(/chat-roll\/2$/)
})

test('Music reports failed queue and distinguishes OBS and preview', async({page})=>{
  let failed=true
  let obs=false
  await page.route('**/accounts/1/media-interactive/**', route=>{
    const url = new URL(route.request().url())
    const settings = {musicProvider:'youtube',kickRewardIds:[],maxViewerTrackDurationSeconds:600}
    if(url.pathname.endsWith('/queue'))return route.fulfill({status:failed?503:200,json:{
      items:[],playback:{settings,nowPlaying:null,overlay:{obs,preview:true,recentlyFailed:obs}},
    }})
    return route.fulfill({json:url.pathname.endsWith('/settings')?settings:[]})
  })
  await page.setViewportSize({width:390,height:844})
  await page.goto('/modules/media-interactive')
  await expect(page.getByText(/Не удалось загрузить очередь/)).toBeVisible()
  await expect(page.getByText('Ничего не играет')).toHaveCount(0)
  failed=false
  await page.getByRole('button',{name:'Повторить'}).click()
  await expect(page.getByText(/Открыт предпросмотр/)).toBeVisible()
  obs=true
  await expect(page.getByText('OBS подключён')).toBeVisible()
  await expect(page.getByText(/Ошибка воспроизведения одного/)).toBeVisible()
  await page.getByRole('tab',{name:'Настройки'}).click()
  await expect(page.getByRole('button',{name:'Настройки плеера и оверлея'})).toBeVisible()
  await page.getByRole('tab',{name:'Плеер'}).click()
  await expect(page.getByText('Ничего не играет')).toBeVisible()
})

test.describe('Narrow touch screens', () => {
  test.use({ hasTouch: true, reducedMotion: 'reduce' })
  test('Chat Roll keeps controls reachable without horizontal scrolling', async ({page}) => {
    await page.route('**/accounts/1/kick/chat/**',route => route.fulfill({json:{slug:'test',messages:[]}}))
    await page.goto('/modules/chat-roll/2')
    for(const width of [320,390]) {
      await page.setViewportSize({width,height:844})
      for(const name of ['Чат','Участники','Победители']){
        const tab=page.getByRole('tab',{name,exact:true})
        await tab.tap()
        await expect(tab).toHaveAttribute('aria-selected','true')
        expect(await tab.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)
        expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      }
      await page.getByRole('button',{name:'Настройки',exact:true}).tap()
      const drawer=page.getByRole('dialog',{name:'Настройки'})
      await expect(drawer).toBeInViewport({ratio:0.99})
      await expect(drawer).toHaveCSS('transform','none')
      await drawer.getByRole('button',{name:'Закрыть'}).tap()
    }
  })
})

test('Chat Roll refreshes chat and participants after a new message', async ({page}) => {
  let live = false
  await page.route('**/accounts/1/kick/chat/**', route => route.fulfill({ json: {
    slug: 'streamer', messages: live ? [{
      id: 'm1', senderName: 'newviewer', senderColor: '#65D2FF', content: ' !GO ', receivedAt: session.createdAt,
    }, {id: 'm2', senderName: 'someone', content: 'hello', receivedAt: session.createdAt}] : [],
  }}))
  await page.route('**/accounts/1/chat-rolls/2/participants**', route => route.fulfill({ json: {
    participants: live ? [{
      id: 2, displayName: 'newviewer', nickColor: '#65D2FF', isEligibleForRoll: true,
      roleIds: ['viewer'], joinedAt: session.createdAt,
    }] : [],
  }}))
  await page.goto('/modules/chat-roll/2')
  await expect(page.getByText('Ждём сообщений', {exact: true})).toBeVisible()
  live = true
  const nick = page.getByText('newviewer', { exact: true })
  await expect(nick).toHaveCount(2, { timeout: 1900 })
  for (const label of await nick.all()) await expect(label).toHaveCSS('color', 'rgb(101, 210, 255)')
})

test('Bonus Buy supports manual scrolling and resumes only with motion enabled', async ({page}) => {
  await page.route('**/bonus-buys/widget/**', route => route.fulfill({json: {
    status: 'active', record: {id: 1, name: 'Test', startBalance: '1000', currencyCode: 'USD'},
    slots: Array.from({length: 30}, (_, i) => ({
      id: i+1, sortOrder: i+1, name: 'Slot '+i, purchaseAmount: '10',
      winAmount: null, multiplier: null, status: 'pending', providerName: null,
    })),
    settings: {width: 400, height: 560, padding: 12, borderRadius: 18,
      ...Object.fromEntries(['background','surface','border','accent','positive','negative','live','textMuted']
        .map(key => [key+'Color','#344358'])),
    },
  }}))
  for (const reducedMotion of ['no-preference','reduce'] as const) {
    await page.emulateMedia({reducedMotion})
    await page.goto('/modules/bonus-buy/widget/550e8400-e29b-41d4-a716-446655440000')
    const box = page.locator('div[tabindex="0"]').filter({hasText: 'Slot 29'}).first()
    const top = () => box.evaluate(el => el.scrollTop)
    await box.hover()
    if (reducedMotion === 'no-preference') await expect.poll(top).toBeGreaterThan(5)
    await page.mouse.wheel(0,350)
    await expect.poll(top, {timeout: 1200}).toBeGreaterThan(300)
    const paused = await top()
    await page.waitForTimeout(300)
    expect(await top()).toBe(paused)
    if (reducedMotion === 'no-preference') await expect.poll(top,{timeout:6500}).toBeGreaterThan(paused)
  }
})

test('First Reaction keeps the keyword through the winner frame and clears after exit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const view = { status: 'active', width: 520, height: 154, phase: 'accepting',
    keyword: '!speed', acceptingStartedAt: new Date().toISOString(),
    acceptDeadlineAt: new Date(Date.now() + 90000).toISOString(), winner: null }
  let payload: object = view
  await page.route('**/first-reactions/widget/**', r => r.fulfill({ json: payload }))
  await page.goto('/modules/first-reaction/widget/550e8400-e29b-41d4-a716-446655440000')
  const frame = page.getByRole('status')
  await expect(frame).toHaveAccessibleName(/!speed/i)
  payload = { ...view, phase: 'closed', keyword: null, winner: { id: 1, winnerDisplayName: 'TestWinner' } }
  await expect(frame).toHaveAccessibleName(/TestWinner.*!speed/i)
  payload = { ...view, phase: 'idle', keyword: null }
  await expect(frame).toHaveCount(0)
  await expect(page.locator('#root')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  payload = { ...view, keyword: '!next' }
  await expect(frame).toHaveAccessibleName(/!next/i)
})
