<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage, useNotification } from 'naive-ui'
import { ArrowLeft, ExternalLink, Mail, Megaphone, MessageSquare } from '@lucide/vue'
import { GithubAlt, Discord, Telegram } from '@vicons/fa'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import { api } from '../api'
import { getRouterPathWithLang } from '../utils'
import { sanitizeHtml } from '../utils/sanitize-html'
import UiCard from '@/components/ui/UiCard.vue'
import UiButton from '@/components/ui/UiButton.vue'

const router = useRouter()
const message = useMessage()
const notification = useNotification()
const { openSettings, announcement, showAdminPage } = useGlobalState()

const { t: headerT, locale } = useScopedI18n('views.Header')
const { t: adminContactT } = useScopedI18n('views.common.AdminContact')

const safeAnnouncement = computed(() => sanitizeHtml(announcement.value))

const showGithubForCurrentUser = computed(() => {
  if (!openSettings.value.showGithub) return false
  if (openSettings.value.showGithubForUser) return true
  return showAdminPage.value
})

const adminContactRaw = computed(() => (openSettings.value.adminContact || '').trim())
const isAdminEmail = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminContactRaw.value))

const adminContactHref = computed(() => {
  const raw = adminContactRaw.value
  if (!raw) return ''
  if (isAdminEmail.value) return `mailto:${raw}`
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.href
  } catch {
    // Plain text contact (e.g. Telegram handle or group ID)
  }
  return ''
})

const communityLinks = [
  {
    name: 'GitHub',
    meta: 'cloudflare_temp_email',
    href: 'https://github.com/dreamhunter2333/cloudflare_temp_email',
    icon: GithubAlt,
  },
  {
    name: 'Discord',
    meta: 'discord.gg',
    href: 'https://discord.gg/dQEwTWhA6Q',
    icon: Discord,
  },
  {
    name: 'Telegram',
    meta: '@cloudflare_temp_email',
    href: 'https://t.me/cloudflare_temp_email',
    icon: Telegram,
  },
]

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
  <div data-testid="support-page" class="tw:flex tw:justify-center tw:px-3 tw:py-6 tw:sm:py-10">
    <div class="tw:w-full tw:max-w-[720px] tw:space-y-5 tw:text-start">
      <!-- 3-column symmetric header: Back button left, centered title -->
      <div class="tw:grid tw:grid-cols-[1fr_auto_1fr] tw:items-center tw:gap-3">
        <div class="tw:justify-self-start">
          <UiButton
            variant="outline"
            size="md"
            data-testid="support-back-button"
            @click="goBack"
          >
            <ArrowLeft class="tw:h-4 tw:w-4 tw:shrink-0 tw:rtl:rotate-180" />
            <span>{{ headerT('mailbox') }}</span>
          </UiButton>
        </div>
        <h1 class="tw:m-0 tw:text-center tw:text-lg tw:font-semibold tw:tracking-tight tw:text-foreground tw:wrap-anywhere">
          {{ headerT('aboutAndSupport') }}
        </h1>
        <div aria-hidden="true" />
      </div>

      <!-- Admin Contact Card -->
      <a
        v-if="adminContactRaw && adminContactHref"
        data-testid="support-admin-contact"
        :href="adminContactHref"
        :target="adminContactHref.startsWith('http') ? '_blank' : undefined"
        :rel="adminContactHref.startsWith('http') ? 'noopener noreferrer' : undefined"
        class="tw:group tw:box-border tw:flex tw:items-center tw:gap-3.5 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:shadow-2xs tw:no-underline tw:transition-colors tw:hover:border-brand/50 tw:hover:bg-accent/40 tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60"
      >
        <span class="tw:grid tw:h-10 tw:w-10 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-brand-soft tw:text-brand">
          <Mail v-if="isAdminEmail" class="tw:h-4.5 tw:w-4.5" />
          <MessageSquare v-else class="tw:h-4.5 tw:w-4.5" />
        </span>
        <span class="tw:min-w-0 tw:flex-1">
          <span class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground tw:wrap-anywhere">
            {{ adminContactT('adminContact', { msg: '' }).replace(/\s*[（(]\s*[)）]\s*$/, '').replace(/[：:\s]+$/, '') }}
          </span>
          <span class="tw:mt-0.5 tw:block tw:text-sm tw:font-semibold tw:text-foreground tw:group-hover:text-brand tw:transition-colors tw:wrap-anywhere">
            {{ adminContactRaw }}
          </span>
        </span>
        <ExternalLink class="tw:h-4 tw:w-4 tw:shrink-0 tw:text-muted-foreground tw:group-hover:text-brand tw:transition-colors" />
      </a>

      <UiCard
        v-else-if="adminContactRaw"
        data-testid="support-admin-contact"
        class="tw:shadow-2xs"
      >
        <div class="tw:flex tw:items-start tw:gap-3.5">
          <span class="tw:grid tw:h-10 tw:w-10 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-brand-soft tw:text-brand">
            <MessageSquare class="tw:h-4.5 tw:w-4.5" />
          </span>
          <p class="tw:m-0 tw:self-center tw:text-sm tw:leading-relaxed tw:text-foreground tw:wrap-anywhere">
            {{ adminContactT('adminContact', { msg: adminContactRaw }) }}
          </p>
        </div>
      </UiCard>

      <!-- Site Announcement Card -->
      <UiCard v-if="safeAnnouncement" data-testid="support-announcement" class="tw:shadow-2xs">
        <div class="tw:flex tw:items-start tw:gap-3.5">
          <span class="tw:mt-0.5 tw:grid tw:h-9 tw:w-9 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-muted tw:text-muted-foreground">
            <Megaphone class="tw:h-4 tw:w-4" />
          </span>
          <div
            class="support-announcement-content tw:min-w-0 tw:flex-1 tw:text-sm tw:leading-relaxed tw:text-foreground tw:wrap-anywhere"
            v-html="safeAnnouncement"
          />
        </div>
      </UiCard>

      <!-- Community Links Grid (respects DISABLE_SHOW_GITHUB / DISABLE_SHOW_GITHUB_FOR_USER) -->
      <div v-if="showGithubForCurrentUser" data-testid="support-community-links" class="tw:grid tw:grid-cols-1 tw:sm:grid-cols-3 tw:gap-3">
        <a
          v-for="item in communityLinks"
          :key="item.name"
          :href="item.href"
          target="_blank"
          rel="noopener noreferrer"
          class="tw:group tw:box-border tw:flex tw:items-center tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:shadow-2xs tw:no-underline tw:transition-colors tw:hover:border-brand/50 tw:hover:bg-accent/40 tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60"
        >
          <span class="tw:grid tw:h-9 tw:w-9 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-muted tw:text-foreground tw:group-hover:bg-brand-soft tw:group-hover:text-brand tw:transition-colors">
            <component :is="item.icon" class="tw:h-4.5 tw:w-4.5" />
          </span>
          <span class="tw:min-w-0 tw:flex-1">
            <span class="tw:flex tw:items-center tw:gap-1 tw:text-sm tw:font-semibold tw:text-foreground tw:group-hover:text-brand tw:transition-colors">
              <span class="tw:truncate">{{ item.name }}</span>
              <ExternalLink class="tw:h-3 tw:w-3 tw:shrink-0 tw:opacity-50 tw:group-hover:opacity-100" />
            </span>
            <span class="tw:mt-0.5 tw:block tw:truncate tw:text-xs tw:text-muted-foreground">
              {{ item.meta }}
            </span>
          </span>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.support-announcement-content :deep(h1),
.support-announcement-content :deep(h2),
.support-announcement-content :deep(h3),
.support-announcement-content :deep(h4) {
  margin-top: 0;
  margin-bottom: 0.5rem;
  font-weight: 600;
  line-height: 1.35;
}

.support-announcement-content :deep(p:last-child) {
  margin-bottom: 0;
}

.support-announcement-content :deep(a) {
  color: var(--brand);
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
