import { computed, effectScope, ref, watch } from 'vue'
import { useEventListener, useSessionStorage, useStorage } from '@vueuse/core'
import { useGlobalState } from '../../store'
import { api } from '../../api'
import { useScopedI18n } from '@/i18n/app'

interface WebPushBinding {
  bindingId: string
  renewAt: number
  expiresAt?: number
  key?: string
}

function getPushStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function useWebPush() {
  const { jwt, settings, openSettings, isTelegram } = useGlobalState()
  const { t } = useScopedI18n('views.index.AccountSettings')
  const message = useMessage()
  const revokeFailed = useSessionStorage<boolean | null>('webPushRevokeFailed', false, {
    writeDefaults: false,
    flush: 'sync',
  })
  if (!isTelegram.value && revokeFailed.value) {
    message.warning(t('pushRevokeFailed'), { duration: 0, closable: true })
    revokeFailed.value = null
  }
  const storageKey = 'webPushBindings'
  const storage = getPushStorage()
  const readBindings = (): Record<string, WebPushBinding> =>
    JSON.parse(storage?.getItem(storageKey) || '{}')
  const bindings = ref<Record<string, WebPushBinding>>({})
  const address = computed(() => settings.value.address)
  const publicKey = computed<string | undefined>(() => openSettings.value.webPushPublicKey)
  const busy = ref(false)
  const enabled = computed(() => !!bindings.value[address.value])
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const navWithStandalone = navigator as Navigator & { standalone?: boolean }
  const install =
    ios && !navWithStandalone.standalone && !window.matchMedia('(display-mode: standalone)').matches
  const supported =
    !!storage
    && !install
    && window.isSecureContext
    && 'serviceWorker' in navigator
    && 'Notification' in window
    && 'PushManager' in window
    && 'locks' in navigator
  const hint = computed(() => {
    if (install) return 'pushInstall'
    if (!supported) return 'pushUnsupported'
    return enabled.value && !busy.value && !bindings.value[address.value]?.expiresAt
      ? 'pushUnconfirmed'
      : ''
  })

  async function withBindingLock<T>(
    mailbox: string,
    action: (mailbox: string, binding: WebPushBinding | undefined) => T | Promise<T>,
  ): Promise<T | undefined> {
    return (await navigator.locks.request(storageKey, async () => {
      if (mailbox !== address.value) return undefined
      // A storage event from the previous lock holder may not have arrived yet.
      bindings.value = readBindings()
      return await action(mailbox, bindings.value[mailbox])
    })) as T | undefined
  }

  async function update(
    mailbox: string,
    method: 'POST' | 'PUT' | 'DELETE',
    subscription?: PushSubscription,
  ): Promise<void> {
    if (mailbox !== address.value) return
    const { bindingId, expiresAt } = bindings.value[mailbox]
    const body: Record<string, unknown> = { address: mailbox, bindingId, subscription }
    if (method === 'DELETE' && !expiresAt) body.unconfirmed = true
    const result = await api.fetch<WebPushBinding | null>('/api/web_push', {
      method,
      showLoading: false,
      body: JSON.stringify(body),
    })
    if (method === 'DELETE' || !result) {
      delete bindings.value[mailbox]
      return
    }
    bindings.value[mailbox] = { ...result, key: subscription?.toJSON().keys?.p256dh }
  }

  async function subscribe(manager: PushManager): Promise<PushSubscription | undefined> {
    const { webPushPublicKey } = await api.fetch<{ webPushPublicKey?: string }>('/open_api/settings', {
      showLoading: false,
    })
    if (!webPushPublicKey) throw new Error('Web Push unavailable')
    const current = await manager.getSubscription()
    const key = atob(webPushPublicKey.replace(/-/g, '+').replace(/_/g, '/'))
    const applicationServerKey = Uint8Array.from(key, char => char.charCodeAt(0))
    const existing = current?.options?.applicationServerKey
    if (
      existing
      && (existing.byteLength !== applicationServerKey.length
        || new Uint8Array(existing).some((byte, i) => byte !== applicationServerKey[i]))
    ) {
      const currentKey = current.toJSON().keys?.p256dh
      if (Object.values(bindings.value).some(binding => !binding.key || binding.key === currentKey)) {
        message.warning(t('pushKeyChanged'))
        return
      }
      await current.unsubscribe()
    } else if (current) {
      return current
    }
    return manager.subscribe({ userVisibleOnly: true, applicationServerKey })
  }

  let pending = false
  function finish(): void {
    busy.value = false
    if (pending) {
      pending = false
      check()
    }
  }

  async function toggle(value: boolean): Promise<void> {
    const mailbox = address.value
    if (busy.value || !mailbox || enabled.value === value) return
    const token = jwt.value
    const id = bindings.value[mailbox]?.bindingId
    busy.value = true
    try {
      if (value && Notification.permission !== 'granted' && (await Notification.requestPermission()) !== 'granted') {
        message.warning(t('pushPermission'))
        return
      }
      await withBindingLock(mailbox, async (lockedMailbox, binding) => {
        if (jwt.value !== token || binding?.bindingId !== id) return
        if (!value) return update(lockedMailbox, 'DELETE')
        const registration = await navigator.serviceWorker.getRegistration()
        if (!registration?.active) throw new Error('Service Worker unavailable')
        const subscription = await subscribe(registration.pushManager)
        if (!subscription || lockedMailbox !== address.value) return
        const bindingId = crypto.randomUUID()
        bindings.value[lockedMailbox] = { bindingId, renewAt: 0 }
        if (readBindings()[lockedMailbox]?.bindingId !== bindingId) {
          delete bindings.value[lockedMailbox]
          message.error(t('pushError'))
          return
        }
        await update(lockedMailbox, 'POST', subscription)
      })
    } catch {
      if (value && bindings.value[mailbox]) pending = true
      else message.error(t('pushError'))
    } finally {
      finish()
    }
  }

  async function revokeBeforeLogout(): Promise<boolean> {
    if (isTelegram.value || !storage) return true
    if (!(storageKey in storage) && !(supported && publicKey.value)) return true
    const mailbox = address.value
    const token = jwt.value
    try {
      await withBindingLock(mailbox, async (lockedMailbox, binding) => {
        if (jwt.value !== token || !binding) return
        await update(lockedMailbox, 'DELETE')
        // A tab opened before notifications were enabled may not be syncing storage.
        if (!publicKey.value) storage.setItem(storageKey, JSON.stringify(bindings.value))
      })
    } catch {
      revokeFailed.value = true
    }
    return address.value === mailbox && jwt.value === token
  }

  async function check(): Promise<void> {
    const mailbox = address.value
    if (!enabled.value || !publicKey.value || !supported || document.hidden) return
    if (busy.value) {
      pending = true
      return
    }
    busy.value = true
    try {
      const bindingId = await withBindingLock(mailbox, (_, binding) => binding?.bindingId)
      if (!bindingId) return
      const { active } = await api.fetch<{ active: boolean }>('/api/web_push/check', {
        method: 'POST',
        showLoading: false,
        body: JSON.stringify({ address: mailbox, bindingId }),
      })
      await withBindingLock(mailbox, (lockedMailbox, binding) => {
        if (binding?.bindingId === bindingId) return checkBinding(lockedMailbox, binding, active)
      })
    } catch {
      message.warning(t('pushError'))
    } finally {
      finish()
    }
  }

  async function checkBinding(
    mailbox: string,
    binding: WebPushBinding,
    active: boolean,
  ): Promise<void> {
    if (!active) {
      // The registration may still commit after this check.
      if (binding.expiresAt) delete bindings.value[mailbox]
      return
    }
    if (mailbox !== address.value) return
    const registration = await navigator.serviceWorker.getRegistration()
    if (!registration?.active) return
    const subscription =
      Notification.permission === 'granted' && (await registration.pushManager.getSubscription())
    if (!subscription) {
      await update(mailbox, 'DELETE')
    } else if (Date.now() >= binding.renewAt || subscription.toJSON().keys?.p256dh !== binding.key) {
      await update(mailbox, 'PUT', subscription)
    }
  }

  watch(
    [publicKey, isTelegram],
    ([key, telegram], _, onCleanup) => {
      if (telegram || !storage || (!key && !(storageKey in storage))) return
      const scope = effectScope()
      onCleanup(() => scope.stop())
      scope.run(() => {
        useStorage(storageKey, bindings, storage, { writeDefaults: false, flush: 'sync' })
        if (!key) return
        useEventListener(document, 'visibilitychange', check)
        useEventListener(window, 'online', check)
        watch(address, check, { immediate: true })
      })
    },
    { immediate: true },
  )

  return { enabled, supported, busy, toggle, hint, check, revokeBeforeLogout }
}
