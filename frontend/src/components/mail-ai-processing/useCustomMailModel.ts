import { computed, effectScope, shallowRef, watch, type Ref } from 'vue'
import { createGlobalState, StorageSerializers, useLocalStorage, useSessionStorage } from '@vueuse/core'
import { useGlobalState } from '../../store'
import type { CustomModelProfile, CustomModelProtocol } from './customMailModel'

interface StoredModelKey {
  baseUrl: string
  protocol: CustomModelProtocol
  value: string
}

interface CustomModelStorage {
  profile: Ref<CustomModelProfile | null>
  keys: Ref<Record<string, StoredModelKey>>
}

export const useCustomMailModel = createGlobalState(() => {
  const { settings } = useGlobalState()
  const address = computed(() => settings.value.address)
  const available = computed(() => settings.value.enableCustomMailProcessing)
  const storage = shallowRef<CustomModelStorage | null>(null)

  watch(
    () => (available.value ? address.value : ''),
    (mailbox, _, onCleanup) => {
      if (!mailbox) {
        storage.value = null
        return
      }
      const scope = effectScope()
      onCleanup(() => scope.stop())
      storage.value = scope.run(() => ({
        profile: useLocalStorage<CustomModelProfile | null>(`mailAiCustomProfile:${mailbox}`, null, {
          serializer: StorageSerializers.object,
        }),
        keys: useSessionStorage<Record<string, StoredModelKey>>('mailAiCustomKeys', {}),
      })) ?? null
    },
    { immediate: true, flush: 'sync' },
  )

  const profile = computed<CustomModelProfile | null | undefined>(() => storage.value?.profile.value)
  const apiKey = computed(() => {
    const key = storage.value?.keys.value[address.value]
    return key?.baseUrl === profile.value?.baseUrl && key?.protocol === profile.value?.protocol
      ? key?.value || ''
      : ''
  })

  function save(config: CustomModelProfile, key: string): void {
    if (!storage.value) return
    storage.value.profile.value = config
    storage.value.keys.value[address.value] = {
      baseUrl: config.baseUrl,
      protocol: config.protocol,
      value: key,
    }
  }

  function clear(): void {
    if (!storage.value) return
    storage.value.profile.value = null
    delete storage.value.keys.value[address.value]
  }

  return { address, available, profile, apiKey, save, clear }
})
