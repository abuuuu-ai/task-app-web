// 后台显示后端推来的通知，点通知打开应用首页。
// 由 vite.config.ts 里 workbox 的 importScripts 加进离线服务，应用没打开也会跑

self.addEventListener('push', (event) => {
  let msg = {}
  try {
    msg = event.data ? event.data.json() : {}
  } catch {
    msg = { body: event.data ? event.data.text() : '' }
  }
  event.waitUntil(
    self.registration.showNotification(msg.title || '汪汪日程', {
      body: msg.body || '',
      // 同一件事的再提醒换掉上一条，通知中心里不堆一串；换掉时照样响一声
      tag: msg.tag,
      renotify: !!msg.tag,
      icon: new URL('pwa-192x192.png', self.registration.scope).href,
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      // 应用开着就切到前台、回首页（App.tsx 的 NotifyGoesHome），没开就打开首页
      if (wins.length) {
        await wins[0].focus()
        wins[0].postMessage({ type: 'open-home' })
        return
      }
      await self.clients.openWindow(new URL('home', self.registration.scope).href)
    })(),
  )
})
