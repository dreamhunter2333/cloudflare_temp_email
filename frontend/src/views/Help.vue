<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage, useNotification } from 'naive-ui'
import { ArrowLeft, MessageSquare } from '@lucide/vue'
import { GithubAlt, Discord, Telegram } from '@vicons/fa'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import { api } from '../api'
import { getRouterPathWithLang } from '../utils'
import { sanitizeHtml } from '../utils/sanitize-html'
import UiCard from '@/components/ui/UiCard.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'

const router = useRouter()
const message = useMessage()
const notification = useNotification()
const { openSettings, announcement } = useGlobalState()

const { t: headerT, locale } = useScopedI18n('views.Header')
const { t: loginT } = useScopedI18n('views.common.Login')
const { t: adminContactT } = useScopedI18n('views.common.AdminContact')

const safeAnnouncement = computed(() => sanitizeHtml(announcement.value))

const adminContactHref = computed(() => {
  const raw = (openSettings.value.adminContact || '').trim()
  if (!raw) return ''
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) return `mailto:${raw}`
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.href
  } catch {
    // Plain text contact (e.g. Telegram handle or group ID)
  }
  return ''
})

const goBack = () => {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push(getRouterPathWithLang('/', locale.value))
  }
}

onMounted(async () => {
  if (!openSettings.value.fetched) {
    await api.getOpenSettings(message, notification)
  }
})
</script>

<template>
  <div data-testid="help-page" class="tw:flex tw:justify-center tw:px-3 tw:py-6 tw:sm:py-10">
    <UiCard class="tw:w-full tw:max-w-[680px] tw:shadow-xs">
      <div class="tw:space-y-5 tw:text-start">
        <div class="tw:space-y-1.5">
          <UiButton
            variant="ghost"
            size="xs"
            data-testid="help-back-button"
            class="tw:-ms-2 tw:text-muted-foreground tw:hover:text-foreground"
            @click="goBack"
          >
            <ArrowLeft class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:rtl:rotate-180" />
            <span>{{ headerT('mailbox') }}</span>
          </UiButton>
          <h1 class="tw:m-0 tw:text-xl tw:font-semibold tw:tracking-tight tw:text-foreground tw:wrap-anywhere">
            {{ loginT('help') }}
          </h1>
        </div>

        <div
          v-if="openSettings.adminContact"
          data-testid="help-admin-contact"
          class="tw:box-border tw:flex tw:items-start tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-muted/40 tw:px-4 tw:py-3.5 tw:text-sm tw:leading-relaxed tw:text-foreground tw:wrap-anywhere"
        >
          <span class="tw:mt-0.5 tw:grid tw:h-8 tw:w-8 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-brand-soft tw:text-brand">
            <MessageSquare class="tw:h-4 tw:w-4" />
          </span>
          <div class="tw:min-w-0 tw:flex-1 tw:self-center">
            <a
              v-if="adminContactHref"
              :href="adminContactHref"
              :target="adminContactHref.startsWith('http') ? '_blank' : undefined"
              :rel="adminContactHref.startsWith('http') ? 'noopener noreferrer' : undefined"
              class="tw:font-medium tw:text-brand tw:hover:underline tw:wrap-anywhere"
            >
              {{ openSettings.adminContact }}
            </a>
            <span v-else>{{ adminContactT('adminContact', { msg: openSettings.adminContact }) }}</span>
          </div>
        </div>

        <div
          v-if="safeAnnouncement"
          data-testid="help-announcement"
          class="tw:text-sm tw:leading-relaxed tw:text-foreground tw:wrap-anywhere"
          v-html="safeAnnouncement"
        />

        <UiSeparator v-if="openSettings.adminContact || safeAnnouncement" />

        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2.5">
          <UiButton as="a" variant="outline" size="md" target="_blank" rel="noopener noreferrer"
            href="https://github.com/dreamhunter2333/cloudflare_temp_email" class="tw:no-underline">
            <GithubAlt class="tw:h-4 tw:w-4 tw:shrink-0" />
            <span>GitHub</span>
          </UiButton>
          <UiButton as="a" variant="outline" size="md" target="_blank" rel="noopener noreferrer"
            href="https://discord.gg/dQEwTWhA6Q" class="tw:no-underline">
            <Discord class="tw:h-4 tw:w-4 tw:shrink-0" />
            <span>Discord</span>
          </UiButton>
          <UiButton as="a" variant="outline" size="md" target="_blank" rel="noopener noreferrer"
            href="https://t.me/cloudflare_temp_email" class="tw:no-underline">
            <Telegram class="tw:h-4 tw:w-4 tw:shrink-0" />
            <span>Telegram</span>
          </UiButton>
        </div>
      </div>
    </UiCard>
  </div>
</template>
