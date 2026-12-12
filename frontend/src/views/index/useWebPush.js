import { computed, effectScope, ref, watch } from 'vue'
import { useEventListener, useStorage } from '@vueuse/core'
import { useGlobalState } from '../../store'
import { api } from '../../api'
import { useScopedI18n } from '@/i18n/app'

export function useWebPush() {
    const { settings, openSettings } = useGlobalState()
    const { t } = useScopedI18n('views.index.AccountSettings')
    const message = useMessage()
    const storageKey = 'webPushBindings'
    const readBindings = () => JSON.parse(localStorage.getItem(storageKey) || '{}')
    const bindings = ref({})
    const address = computed(() => settings.value.address)
    const publicKey = computed(() => openSettings.value.webPushPublicKey)
    const busy = ref(false)
    const enabled = computed(() => !!bindings.value[address.value])
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
        || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    const install = ios && !navigator.standalone && !window.matchMedia('(display-mode: standalone)').matches
    const supported = !install && window.isSecureContext && 'serviceWorker' in navigator
        && 'Notification' in window && 'PushManager' in window && 'locks' in navigator
    const hint = computed(() => {
        if (install) return 'pushInstall'
        if (!supported) return 'pushUnsupported'
        return enabled.value && !busy.value && !bindings.value[address.value].expiresAt ? 'pushUnconfirmed' : ''
    })

    function withBindingLock(mailbox, action) {
        return navigator.locks.request(storageKey, () => {
            if (mailbox !== address.value) return
            // A storage event from the previous lock holder may not have arrived yet.
            bindings.value = readBindings()
            return action(mailbox, bindings.value[mailbox])
        })
    }

    async function update(mailbox, method, subscription) {
        if (mailbox !== address.value) return
        const { bindingId } = bindings.value[mailbox]
        const result = await api.fetch('/api/web_push', {
            method, showLoading: false,
            body: JSON.stringify({ address: mailbox, bindingId, subscription }),
        })
        if (method === 'DELETE' || !result) {
            delete bindings.value[mailbox]
            return
        }
        bindings.value[mailbox] = { ...result, key: subscription.toJSON().keys.p256dh }
    }

    async function getSubscription(manager, create) {
        const current = await manager.getSubscription()
        if (!current && !create) return null
        const key = atob(publicKey.value.replace(/-/g, '+').replace(/_/g, '/'))
        const applicationServerKey = Uint8Array.from(key, char => char.charCodeAt(0))
        const existing = current?.options?.applicationServerKey
        if (existing && (existing.byteLength !== applicationServerKey.length
            || new Uint8Array(existing).some((byte, i) => byte !== applicationServerKey[i]))) {
            await current.unsubscribe()
        } else if (current) {
            return current
        }
        return manager.subscribe({ userVisibleOnly: true, applicationServerKey })
    }

    let pending = false
    function finish() {
        busy.value = false
        if (pending) {
            pending = false
            check()
        }
    }

    async function toggle(value) {
        const mailbox = address.value
        if (busy.value || !mailbox || enabled.value === value) return
        const id = bindings.value[mailbox]?.bindingId
        busy.value = true
        try {
            if (value && Notification.permission !== 'granted' && await Notification.requestPermission() !== 'granted') {
                message.warning(t('pushPermission'))
                return
            }
            await withBindingLock(mailbox, async (mailbox, binding) => {
                if (binding?.bindingId !== id) return
                if (!value) return update(mailbox, 'DELETE')
                const registration = await navigator.serviceWorker.getRegistration()
                if (!registration?.active) throw new Error('Service Worker unavailable')
                const subscription = await getSubscription(registration.pushManager, true)
                if (mailbox !== address.value) return
                const bindingId = crypto.randomUUID()
                bindings.value[mailbox] = { bindingId, renewAt: 0 }
                if (readBindings()[mailbox]?.bindingId !== bindingId) {
                    delete bindings.value[mailbox]
                    message.error(t('pushError'))
                    return
                }
                await update(mailbox, 'POST', subscription)
            })
        } catch {
            if (value && bindings.value[mailbox]) pending = true
            else message.error(t('pushError'))
        } finally {
            finish()
        }
    }

    async function check() {
        const mailbox = address.value
        if (!enabled.value || !publicKey.value || !supported || document.hidden) return
        if (busy.value) {
            pending = true
            return
        }
        busy.value = true
        try {
            await withBindingLock(mailbox, checkBinding)
        } catch {
            message.warning(t('pushError'))
        } finally {
            finish()
        }
    }

    async function checkBinding(mailbox, binding) {
        if (!binding) return
        const { active } = await api.fetch('/api/web_push/check', {
            method: 'POST', showLoading: false,
            body: JSON.stringify({ address: mailbox, bindingId: binding.bindingId }),
        })
        if (!active) {
            delete bindings.value[mailbox]
            if (!binding.expiresAt) message.error(t('pushError'))
            return
        }
        if (mailbox !== address.value) return
        const registration = await navigator.serviceWorker.getRegistration()
        if (!registration?.active) return
        const subscription = Notification.permission === 'granted' && await getSubscription(registration.pushManager, false)
        if (!subscription) {
            await update(mailbox, 'DELETE')
        } else if (Date.now() >= binding.renewAt || subscription.toJSON().keys.p256dh !== binding.key) {
            await update(mailbox, 'PUT', subscription)
        }
    }

    watch(publicKey, (key, _, onCleanup) => {
        if (!key) return
        const scope = effectScope()
        onCleanup(() => scope.stop())
        scope.run(() => {
            useStorage(storageKey, bindings, undefined, { writeDefaults: false, flush: 'sync' })
            useEventListener(document, 'visibilitychange', check)
            useEventListener(window, 'online', check)
            watch(address, check, { immediate: true })
        })
    }, { immediate: true })
    return { enabled, supported, busy, toggle, hint, check }
}
