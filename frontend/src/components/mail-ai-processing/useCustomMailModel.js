import { computed } from 'vue';
import { createGlobalState, useLocalStorage, useSessionStorage } from '@vueuse/core';
import { useGlobalState } from '../../store';

const useCustomModels = createGlobalState(() => ({
  profiles: useLocalStorage('mailAiCustomProfiles', {}),
  keys: useSessionStorage('mailAiCustomKeys', {}),
}));

export function useCustomMailModel() {
  const { settings } = useGlobalState();
  const address = computed(() => settings.value.address);
  const available = computed(() => settings.value.enableCustomMailProcessing && !settings.value.enableMailProcessing);
  const storage = computed(() => available.value ? useCustomModels() : null);
  const profile = computed(() => storage.value?.profiles.value[address.value]);
  const apiKey = computed(() => {
    const key = storage.value?.keys.value[address.value];
    return key?.baseUrl === profile.value?.baseUrl && key?.protocol === profile.value?.protocol ? key?.value || '' : '';
  });

  function save(config, key) {
    if (!storage.value || !address.value) return;
    storage.value.profiles.value[address.value] = config;
    storage.value.keys.value[address.value] = { baseUrl: config.baseUrl, protocol: config.protocol, value: key };
  }

  function clear() {
    if (!storage.value || !address.value) return;
    delete storage.value.profiles.value[address.value];
    delete storage.value.keys.value[address.value];
  }

  return { address, available, profile, apiKey, save, clear };
}
