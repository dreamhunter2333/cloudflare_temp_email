<script setup lang="ts">
import { computed, type Component } from 'vue';
import { useScopedI18n } from '@/i18n/app';
import { Code, Copy, Link } from '@lucide/vue';
import UiAlert from '@/components/ui/UiAlert.vue';
import UiButton from '@/components/ui/UiButton.vue';
import { useIsMobile } from '../utils/composables';

const message = useMessage();
const isMobile = useIsMobile();
const { t: addressT } = useScopedI18n('components.AddressSelect');
const { t } = useScopedI18n('components.AiExtractInfo')

const props = defineProps({
  metadata: {
    type: String,
    default: null
  },
  compact: {
    type: Boolean,
    default: false
  }
});

interface AiExtractData {
  type: string;
  result: string;
  result_text?: string;
}

const aiExtract = computed<AiExtractData | null>(() => {
  if (!props.metadata) return null;
  try {
    const data = JSON.parse(props.metadata) as { ai_extract?: AiExtractData | null };
    return data.ai_extract || null;
  } catch (e) {
    return null;
  }
});

const typeLabel = computed(() => {
  if (!aiExtract.value) return '';
  const typeMap: Record<string, string> = {
    auth_code: t('authCode'),
    auth_link: t('authLink'),
    service_link: t('serviceLink'),
    subscription_link: t('subscriptionLink'),
    other_link: t('otherLink'),
  };
  return typeMap[aiExtract.value.type] || '';
});

const typeIcon = computed<Component | undefined>(() => {
  if (!aiExtract.value) return undefined;
  const iconMap: Record<string, Component> = {
    auth_code: Code,
    auth_link: Link,
    service_link: Link,
    subscription_link: Link,
    other_link: Link,
  };
  return iconMap[aiExtract.value.type];
});

const isLink = computed(() => {
  return aiExtract.value && aiExtract.value.type !== 'auth_code';
});

const displayText = computed(() => {
  if (!aiExtract.value) return '';
  // For auth_code, always show the raw result (verification code)
  if (aiExtract.value.type === 'auth_code') {
    return aiExtract.value.result;
  }
  // For links, prefer result_text as display label
  return aiExtract.value.result_text || aiExtract.value.result;
});

const copyToClipboard = async () => {
  if (!aiExtract.value) return;
  try {
    await navigator.clipboard.writeText(aiExtract.value.result);
    message.success(t('copySuccess'));
  } catch (e) {
    message.error(t('copyFailed'));
  }
};

const openLink = () => {
  if (isLink.value && aiExtract.value?.result) {
    window.open(aiExtract.value.result, '_blank');
  }
};
</script>

<template>
  <div v-if="aiExtract?.result" class="ai-extract-info tw:mb-2.5">
    <UiAlert v-if="!compact" variant="info" closable>
      <div class="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:font-medium">
        <component :is="typeIcon" class="tw:size-4 tw:text-brand" />
        {{ typeLabel }}
      </div>
      <div class="tw:mt-1 tw:flex tw:flex-wrap tw:items-center tw:gap-2">
        <strong v-if="!isLink" class="tw:font-mono tw:text-lg">{{ displayText }}</strong>
        <span v-else :class="isMobile ? 'tw:wrap-anywhere' : 'tw:truncate tw:max-w-[400px]'" :title="displayText">{{ displayText }}</span>
        <UiButton size="icon-xs" variant="ghost" :aria-label="addressT('copy')" @click="copyToClipboard">
          <Copy class="tw:size-4" />
        </UiButton>
        <UiButton v-if="isLink" size="xs" variant="outline" @click="openLink">{{ t('open') }}</UiButton>
      </div>
    </UiAlert>
    <UiButton v-else size="xs" variant="ghost" class="tw:max-w-full tw:bg-brand-soft tw:text-brand"
      :title="isMobile ? undefined : displayText" @click="copyToClipboard">
      <component :is="typeIcon" class="tw:size-3.5 tw:shrink-0" />
      <span class="tw:max-w-[150px] tw:truncate">{{ typeLabel }}: {{ displayText }}</span>
    </UiButton>
  </div>
</template>
