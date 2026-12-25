<script setup lang="ts">
import { computed, type Component } from 'vue';
import { useScopedI18n } from '@/i18n/app';
import { ContentCopyOutlined, LinkRound, CodeRound } from '@vicons/material';
import { useMessage } from 'naive-ui';
import { useGlobalState } from '../store';
import { useIsMobile } from '../utils/composables';

const message = useMessage();
const { isDark } = useGlobalState();
const isMobile = useIsMobile();

// Dark mode: use Gmail's softer blue (#A8C7FA) for better readability
const alertThemeOverrides = computed(() => {
  if (isDark.value) {
    return {
      colorSuccess: 'rgba(168, 199, 250, 0.15)',
      borderSuccess: '1px solid rgba(168, 199, 250, 0.3)',
      iconColorSuccess: '#A8C7FA',
      titleTextColorSuccess: '#A8C7FA',
    }
  }
  return {}
});

const tagThemeOverrides = computed(() => {
  if (isDark.value) {
    return {
      colorSuccess: 'rgba(168, 199, 250, 0.15)',
      borderSuccess: '1px solid rgba(168, 199, 250, 0.3)',
      textColorSuccess: '#A8C7FA',
    }
  }
  return {}
});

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
    auth_code: CodeRound,
    auth_link: LinkRound,
    service_link: LinkRound,
    subscription_link: LinkRound,
    other_link: LinkRound,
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
  <div v-if="aiExtract && aiExtract.result" class="ai-extract-info">
    <n-alert v-if="!compact" type="success" closable :theme-overrides="alertThemeOverrides">
      <template #icon>
        <n-icon :component="typeIcon" />
      </template>
      <template #header>
        {{ typeLabel }}
      </template>
      <n-space align="center">
        <n-text v-if="aiExtract.type === 'auth_code'" strong style="font-size: 18px; font-family: monospace;">
          {{ aiExtract.result }}
        </n-text>
        <span v-else-if="isMobile" style="overflow-wrap: anywhere;">{{ displayText }}</span>
        <n-ellipsis v-else style="max-width: 400px;">
          {{ displayText }}
        </n-ellipsis>
        <n-button size="small" @click="copyToClipboard" tertiary>
          <template #icon>
            <n-icon :component="ContentCopyOutlined" />
          </template>
        </n-button>
        <n-button v-if="isLink" size="small" @click="openLink" tertiary type="primary">
          {{ t('open') }}
        </n-button>
      </n-space>
    </n-alert>
    <n-tag v-else type="success" @click="copyToClipboard" style="cursor: pointer;" size="small" :theme-overrides="tagThemeOverrides">
      <template #icon>
        <n-icon :component="typeIcon" />
      </template>
      <n-ellipsis :tooltip="!isMobile" style="max-width: 150px;">
        {{ typeLabel }}: {{ displayText }}
      </n-ellipsis>
    </n-tag>
  </div>
</template>

<style scoped>
.ai-extract-info {
  margin-bottom: 10px;
}
</style>
