import { computed, effectScope, shallowRef, watch } from 'vue';
import { createGlobalState, StorageSerializers, useLocalStorage, useSessionStorage } from '@vueuse/core';
import { useGlobalState } from '../../store';

export const useCustomMailModel = createGlobalState(() => {
  const { settings } = useGlobalState();
  const address = computed(() => settings.value.address);
  const available = computed(() => settings.value.enableCustomMailProcessing);
  const storage = shallowRef(null);
  watch(() => available.value ? address.value : '', (mailbox, _, onCleanup) => {
    if (!mailbox) {
      storage.value = null;
      return;
    }
    const scope = effectScope();
    onCleanup(() => scope.stop());
    storage.value = scope.run(() => ({
      profile: useLocalStorage(`mailAiCustomProfile:${mailbox}`, null, { serializer: StorageSerializers.object }),
      keys: useSessionStorage('mailAiCustomKeys', {}),
    }));
  }, { immediate: true, flush: 'sync' });

  const profile = computed(() => storage.value?.profile.value);
  const apiKey = computed(() => {
    const key = storage.value?.keys.value[address.value];
    return key?.baseUrl === profile.value?.baseUrl && key?.protocol === profile.value?.protocol ? key?.value || '' : '';
  });

  function save(config, key) {
    if (!storage.value) return;
    storage.value.profile.value = config;
    storage.value.keys.value[address.value] = { baseUrl: config.baseUrl, protocol: config.protocol, value: key };
  }

  function clear() {
    if (!storage.value) return;
    storage.value.profile.value = null;
    delete storage.value.keys.value[address.value];
  }

  return { address, available, profile, apiKey, save, clear };
});
