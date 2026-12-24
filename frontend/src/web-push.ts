/// <reference lib="webworker" />

export {}
declare const self: ServiceWorkerGlobalScope

self.addEventListener('push', event => {
    if (!event.data) return
    const { mailId, title, body }: { mailId: number; title: string; body: string } = event.data.json()
    const titles: Record<string, string> = {
        ar: 'رسالة جديدة', de: 'Neue E-Mail', es: 'Nuevo correo', fr: 'Nouveau message',
        it: 'Nuova email', ja: '新着メール', pt: 'Novo e-mail', ru: 'Новое письмо', vi: 'Thư mới',
        zh: /TW|HK|Hant/i.test(navigator.language) ? '收到新郵件' : '收到新邮件',
    }
    const fallback = titles[navigator.language.split('-')[0]] || 'New email'
    event.waitUntil(self.registration.showNotification(title || fallback, {
        body, icon: '/logo.png', data: { mailId },
    }))
})

self.addEventListener('notificationclick', event => {
    event.notification.close()
    const mailId = event.notification.data?.mailId
    if (Number.isSafeInteger(mailId) && mailId > 0) {
        event.waitUntil(self.clients.openWindow('/?mail_id=' + mailId))
    }
})
