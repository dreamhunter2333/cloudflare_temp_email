<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue';
import { useStorage } from '@vueuse/core'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import {
  BarChart3,
  Bot,
  ChevronRight,
  Cpu,
  Database,
  FileQuestion,
  KeyRound,
  LogOut,
  Mail,
  Mailbox,
  MailPlus,
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Send,
  SendHorizontal,
  Settings,
  ShieldAlert,
  ShieldBan,
  ShieldCheck,
  Sliders,
  Sparkles,
  Ticket,
  UserCog,
  Users,
  Webhook as WebhookIcon,
  Wrench,
  X,
} from '@lucide/vue'

import { useGlobalState } from '../store'
import { api } from '../api'
import { getRouterPathWithLang } from '../utils'
import { useIsMobile } from '../utils/composables'
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'

import SenderAccess from './admin/SenderAccess.vue'
import Statistics from "./admin/Statistics.vue"
import SendBox from './admin/SendBox.vue';
import Account from './admin/Account.vue';
import CreateAccount from './admin/CreateAccount.vue';
import AccountSettings from './admin/AccountSettings.vue';
import UserManagement from './admin/UserManagement.vue';
import UserSettings from './admin/UserSettings.vue';
import UserOauth2Settings from './admin/UserOauth2Settings.vue';
import RoleAddressConfig from './admin/RoleAddressConfig.vue';
import Mails from './admin/Mails.vue';
import MailsUnknow from './admin/MailsUnknow.vue';
import Maintenance from './admin/Maintenance.vue';
import DatabaseManager from './admin/DatabaseManager.vue';
import Telegram from './admin/Telegram.vue';
import Webhook from './admin/Webhook.vue';
import MailWebhook from './admin/MailWebhook.vue';
import WorkerConfig from './admin/WorkerConfig.vue';
import IpBlacklistSettings from './admin/IpBlacklistSettings.vue';
import AiExtractSettings from './admin/AiExtractSettings.vue';
import RedeemCodes from './admin/RedeemCodes.vue';

const {
  adminAuth, showAdminAuth, adminTab, loading,
  showAdminPage, userSettings,
  openSettings, showUserSystem
} = useGlobalState()
const isMobile = useIsMobile()
const message = useMessage()
const notification = useNotification()
const router = useRouter()

const SendMail = defineAsyncComponent(() => {
  loading.value = true;
  return import('./admin/SendMail.vue')
    .finally(() => loading.value = false);
});

const showLogoutModal = ref(false)
const logoutLoading = ref(false)
const showMobileSidebar = ref(false)

interface AdminNavItem {
  key: string
  label: string
  icon: Component
  visible?: boolean
}

interface AdminNavGroup {
  key: string
  label: string
  items: AdminNavItem[]
}

const LEGACY_TAB_MAP: Record<string, string> = {
  qucickSetup: 'database',
  user: 'user_management',
}

const handleLogout = async () => {
  if (logoutLoading.value) return
  logoutLoading.value = true
  try {
    // 清空管理员认证
    adminAuth.value = '';
    // 重置管理员相关状态
    showAdminAuth.value = false;
    adminTab.value = 'account';
    showLogoutModal.value = false;
    // 显示成功提示并跳转
    message.success(t('logoutSuccess'));
    await router.push(getRouterPathWithLang('/', locale.value));
  } finally {
    logoutLoading.value = false
  }
}

const { t, locale } = useScopedI18n('views.Admin')

const navGroups = computed<AdminNavGroup[]>(() => {
  const rawGroups: AdminNavGroup[] = [
    {
      key: 'quickSetup',
      label: t('qucickSetup'),
      items: [
        { key: 'database', label: t('database'), icon: Database },
        { key: 'workerconfig', label: t('workerconfig'), icon: Cpu },
      ],
    },
    {
      key: 'mailboxes',
      label: t('mailbox_management'),
      items: [
        { key: 'account', label: t('mailbox_list'), icon: Mailbox },
        { key: 'account_create', label: t('mailbox_create'), icon: MailPlus },
        { key: 'account_settings', label: t('mailbox_settings'), icon: Sliders },
        { key: 'senderAccess', label: t('senderAccess'), icon: ShieldAlert },
        { key: 'ipBlacklistSettings', label: t('ipBlacklistSettings'), icon: ShieldBan },
        { key: 'aiExtractSettings', label: t('aiExtractSettings'), icon: Sparkles },
        { key: 'webhook', label: t('webhookSettings'), icon: WebhookIcon },
      ],
    },
    {
      key: 'users',
      label: t('user'),
      items: [
        { key: 'user_management', label: t('user_management'), icon: Users, visible: showUserSystem.value },
        { key: 'user_settings', label: t('user_settings'), icon: UserCog, visible: showUserSystem.value },
        { key: 'userOauth2Settings', label: t('userOauth2Settings'), icon: KeyRound, visible: showUserSystem.value },
        { key: 'roleAddressConfig', label: t('roleAddressConfig'), icon: Settings, visible: showUserSystem.value },
      ],
    },
    {
      key: 'emails',
      label: t('groupMails'),
      items: [
        { key: 'mails', label: t('mails'), icon: Mail },
        { key: 'unknow', label: t('unknow'), icon: FileQuestion },
        { key: 'sendBox', label: t('sendBox'), icon: SendHorizontal },
        { key: 'sendMail', label: t('sendMail'), icon: Send },
        { key: 'mailWebhook', label: t('mailWebhook'), icon: WebhookIcon },
      ],
    },
    {
      key: 'tools',
      label: t('groupExtensions'),
      items: [
        { key: 'telegram', label: t('telegram'), icon: Bot },
        { key: 'statistics', label: t('statistics'), icon: BarChart3 },
        { key: 'redeemCodes', label: t('redeemCodes'), icon: Ticket, visible: Boolean(openSettings.value.enableRedeemCode) },
      ],
    },
    {
      key: 'maintenance',
      label: t('groupSystem'),
      items: [
        { key: 'maintenance', label: t('maintenance'), icon: Wrench },
        { key: 'adminAccount', label: t('adminAccount'), icon: ShieldCheck },
      ],
    },
  ]
  return rawGroups.map(group => ({
    ...group,
    items: group.items.filter(item => item.visible !== false),
  })).filter(group => group.items.length > 0)
})

const allNavItems = computed(() => navGroups.value.flatMap(g => g.items))
const activeNavItem = computed(() => allNavItems.value.find(item => item.key === adminTab.value) || allNavItems.value[0])
const activeNavGroup = computed(() => navGroups.value.find(g => g.items.some(item => item.key === adminTab.value)))

const selectAdminTab = (key: string) => {
  adminTab.value = key
  showMobileSidebar.value = false
  window.scrollTo({ top: 0 })
}

watch(
  [() => openSettings.value.fetched, () => userSettings.value.fetched, allNavItems, adminTab],
  ([openFetched, userFetched, items, current]) => {
    if (!openFetched || !userFetched || items.length === 0) return
    const mapped = LEGACY_TAB_MAP[current] ?? current
    if (mapped !== current && items.some(item => item.key === mapped)) {
      adminTab.value = mapped
      return
    }
    if (!items.some(item => item.key === current)) {
      adminTab.value = items.find(item => item.key === 'account')?.key || items[0].key
    }
  },
  { immediate: true }
)

let isActive = true
const needsAdminAuth = computed(() => !showAdminPage.value || showAdminAuth.value)
const redirectIfUnauthenticated = async () => {
  if (!isActive) return
  if (openSettings.value.fetched && userSettings.value.fetched && needsAdminAuth.value) {
    await router.replace(getRouterPathWithLang('/admin-portal/login', locale.value))
  }
}

onBeforeUnmount(() => {
  isActive = false
})

watch(
  () => [openSettings.value.fetched, userSettings.value.fetched, needsAdminAuth.value],
  () => {
    void redirectIfUnauthenticated()
  },
  { immediate: true }
)

// 判断是否通过 admin password 登录（而非用户管理员权限）
const isAdminPasswordLogin = computed(() => !!adminAuth.value)

// 获取当前登录方式
const currentLoginMethod = computed(() => {
  if (adminAuth.value) {
    return t('loginViaPassword');
  } else if (userSettings.value.is_admin) {
    return t('loginViaUserAdmin');
  } else if (openSettings.value.disableAdminPasswordCheck) {
    return t('loginViaDisabledCheck');
  }
  return '';
})

const mobileNavTriggerRef = ref<HTMLButtonElement | null>(null)
const mobileDrawerRef = ref<HTMLElement | null>(null)
const mobileDrawerCloseRef = ref<HTMLButtonElement | null>(null)
const desktopSidebarCollapsed = useStorage('adminSidebarCollapsed', false)
const railTooltip = ref<{ label: string; y: number; left?: number; right?: number } | null>(null)

const showRailTooltip = (event: MouseEvent | FocusEvent, label: string) => {
  if (!desktopSidebarCollapsed.value) return
  const el = event.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  const isRtl = document.documentElement.dir === 'rtl' || getComputedStyle(el).direction === 'rtl'
  railTooltip.value = {
    label,
    y: rect.top + rect.height / 2,
    ...(isRtl
      ? { right: Math.max(8, window.innerWidth - rect.left + 10) }
      : { left: rect.right + 10 }),
  }
}

const hideRailTooltip = () => {
  railTooltip.value = null
}

const getMobileDrawerFocusables = (): HTMLElement[] => {
  const container = mobileDrawerRef.value
  if (!container) return []
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  )
}

const handleMobileDrawerKeydown = (event: KeyboardEvent) => {
  if (!showMobileSidebar.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    showMobileSidebar.value = false
    return
  }
  if (event.key === 'Tab') {
    const focusables = getMobileDrawerFocusables()
    if (focusables.length === 0) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    const active = document.activeElement as HTMLElement | null
    const inside = Boolean(active && mobileDrawerRef.value?.contains(active))
    if (event.shiftKey) {
      if (!inside || active === first) {
        event.preventDefault()
        last.focus()
      }
    } else if (!inside || active === last) {
      event.preventDefault()
      first.focus()
    }
  }
}

watch(showMobileSidebar, async (open, prev) => {
  if (open) {
    window.addEventListener('keydown', handleMobileDrawerKeydown)
    await nextTick()
    mobileDrawerCloseRef.value?.focus()
  } else {
    window.removeEventListener('keydown', handleMobileDrawerKeydown)
    if (prev) {
      await nextTick()
      mobileNavTriggerRef.value?.focus()
    }
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleMobileDrawerKeydown)
})

onMounted(async () => {
  // make sure openSettings is fetched for turnstile check
  if (!openSettings.value.fetched) await api.getOpenSettings(message, notification);
  // make sure user_id is fetched
  if (!userSettings.value.user_id) await api.getUserSettings(message);
  await redirectIfUnauthenticated();
})
</script>

<template>
  <div v-if="openSettings.fetched && userSettings.fetched">
    <div
      v-if="showAdminPage && !showAdminAuth"
      class="tw:flex tw:flex-col tw:gap-4 tw:md:flex-row tw:md:items-start tw:md:gap-5"
    >
      <!-- Mobile left-sidebar trigger + slide-over drawer -->
      <template v-if="isMobile">
        <button
          ref="mobileNavTriggerRef"
          type="button"
          data-testid="admin-mobile-nav-trigger"
          :aria-expanded="showMobileSidebar"
          :aria-label="activeNavItem?.label || t('adminAccount')"
          class="tw:box-border tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:justify-between tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-3 tw:py-2.5 tw:text-start tw:shadow-2xs tw:transition-colors tw:hover:bg-accent/50"
          @click="showMobileSidebar = true"
        >
          <span class="tw:flex tw:min-w-0 tw:items-center tw:gap-2.5">
            <span class="tw:grid tw:h-7 tw:w-7 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-brand-soft tw:text-brand">
              <PanelLeft class="tw:h-4 tw:w-4" />
            </span>
            <span class="tw:flex tw:min-w-0 tw:flex-col">
              <span v-if="activeNavGroup?.label" class="tw:truncate tw:text-[11px] tw:leading-tight tw:text-muted-foreground">
                {{ activeNavGroup.label }}
              </span>
              <span class="tw:truncate tw:text-sm tw:font-medium tw:leading-snug tw:text-foreground">
                {{ activeNavItem?.label }}
              </span>
            </span>
          </span>
          <ChevronRight class="tw:h-4 tw:w-4 tw:shrink-0 tw:text-muted-foreground" />
        </button>

        <Teleport to="body">
          <div
            v-if="showMobileSidebar"
            ref="mobileDrawerRef"
            class="tw:fixed tw:inset-0 tw:z-50 tw:flex"
            role="dialog"
            aria-modal="true"
            :aria-label="t('adminAccount')"
            @keydown.esc="showMobileSidebar = false"
          >
            <div
              class="tw:fixed tw:inset-0 tw:bg-black/45 tw:backdrop-blur-[1px]"
              @click="showMobileSidebar = false"
            />
            <div class="tw:relative tw:z-10 tw:flex tw:h-full tw:w-[272px] tw:max-w-[85vw] tw:flex-col tw:border-e tw:border-border tw:bg-card tw:shadow-xl">
              <div class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:border-b tw:border-border tw:px-4 tw:py-3">
                <span class="tw:truncate tw:text-sm tw:font-semibold tw:text-foreground">{{ t('adminAccount') }}</span>
                <button
                  ref="mobileDrawerCloseRef"
                  type="button"
                  aria-label="Close"
                  class="tw:inline-flex tw:h-7 tw:w-7 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:bg-accent tw:hover:text-foreground"
                  @click="showMobileSidebar = false"
                >
                  <X class="tw:h-4 tw:w-4" />
                </button>
              </div>
              <div class="tw:flex-1 tw:overflow-y-auto tw:p-2.5">
                <div class="tw:flex tw:flex-col tw:gap-2">
                  <template v-for="(group, groupIdx) in navGroups" :key="group.key">
                    <UiSeparator v-if="groupIdx > 0" class="tw:my-0.5" />
                    <div class="tw:flex tw:flex-col tw:gap-0.5">
                      <div
                        v-if="group.label"
                        class="tw:px-2.5 tw:pt-1 tw:pb-1 tw:text-start tw:text-[11px] tw:font-semibold tw:tracking-wide tw:text-muted-foreground/80"
                      >
                        {{ group.label }}
                      </div>
                      <nav class="tw:flex tw:flex-col tw:gap-0.5">
                        <button
                          v-for="item in group.items"
                          :key="item.key"
                          type="button"
                          :aria-pressed="adminTab === item.key"
                          class="tw:box-border tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-lg tw:border-0 tw:px-2.5 tw:py-2 tw:text-start tw:text-sm tw:font-medium tw:transition-colors"
                          :class="adminTab === item.key
                            ? 'tw:bg-brand-soft tw:text-brand'
                            : 'tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground'"
                          @click="selectAdminTab(item.key)"
                        >
                          <component :is="item.icon" class="tw:h-4 tw:w-4 tw:shrink-0" />
                          <span class="tw:truncate">{{ item.label }}</span>
                        </button>
                      </nav>
                    </div>
                  </template>
                </div>
              </div>
            </div>
          </div>
        </Teleport>
      </template>

      <!-- Desktop collapsible single-level grouped sidebar (full or 56px icon rail) -->
      <aside
        v-else
        class="tw:box-border tw:flex tw:max-h-[calc(100vh-5.5rem)] tw:shrink-0 tw:flex-col tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2 tw:shadow-xs tw:transition-[width] tw:duration-200 tw:md:sticky tw:md:top-[calc(var(--app-header-height)+0.75rem)]"
        :class="desktopSidebarCollapsed ? 'tw:w-14 tw:items-center' : 'tw:w-56 tw:p-2.5'"
      >
        <div
          class="tw:box-border tw:flex tw:w-full tw:shrink-0 tw:items-center tw:border-b tw:border-border/70 tw:pb-1.5"
          :class="desktopSidebarCollapsed ? 'tw:justify-center' : 'tw:justify-between tw:gap-1 tw:px-2'"
        >
          <span v-if="!desktopSidebarCollapsed" class="tw:truncate tw:text-xs tw:font-semibold tw:text-foreground">
            {{ t('adminAccount') }}
          </span>
          <button
            type="button"
            :data-testid="desktopSidebarCollapsed ? 'admin-desktop-sidebar-expand' : 'admin-desktop-sidebar-collapse'"
            :aria-label="desktopSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
            class="tw:inline-flex tw:h-7 tw:w-7 tw:shrink-0 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:bg-accent tw:hover:text-foreground"
            @click="() => { hideRailTooltip(); desktopSidebarCollapsed = !desktopSidebarCollapsed }"
          >
            <PanelLeftOpen v-if="desktopSidebarCollapsed" class="tw:h-4 tw:w-4" />
            <PanelLeftClose v-else class="tw:h-3.5 tw:w-3.5" />
          </button>
        </div>

        <div class="tw:flex tw:min-h-0 tw:w-full tw:flex-col tw:gap-2 tw:overflow-y-auto tw:overscroll-contain">
          <template v-for="(group, groupIdx) in navGroups" :key="group.key">
            <UiSeparator v-if="groupIdx > 0" class="tw:my-0.5 tw:w-full" />
            <div class="tw:flex tw:w-full tw:flex-col tw:gap-0.5" :class="desktopSidebarCollapsed ? 'tw:items-center' : ''">
              <div
                v-if="group.label && !desktopSidebarCollapsed"
                class="tw:px-2.5 tw:pt-1 tw:pb-1 tw:text-start tw:text-[11px] tw:font-semibold tw:tracking-wide tw:text-muted-foreground/80"
              >
                {{ group.label }}
              </div>
              <nav class="tw:flex tw:w-full tw:flex-col tw:gap-0.5" :class="desktopSidebarCollapsed ? 'tw:items-center' : ''">
                <button
                  v-for="item in group.items"
                  :key="item.key"
                  type="button"
                  :aria-pressed="adminTab === item.key"
                  :aria-label="item.label"
                  class="tw:box-border tw:flex tw:cursor-pointer tw:items-center tw:rounded-lg tw:border-0 tw:font-medium tw:transition-colors"
                  :class="[
                    desktopSidebarCollapsed
                      ? 'tw:h-9 tw:w-9 tw:max-w-full tw:justify-center tw:p-0'
                      : 'tw:w-full tw:gap-2.5 tw:px-2.5 tw:py-1.5 tw:text-start tw:text-[13px]',
                    adminTab === item.key
                      ? 'tw:bg-brand-soft tw:text-brand'
                      : 'tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground',
                  ]"
                  @mouseenter="showRailTooltip($event, item.label)"
                  @mouseleave="hideRailTooltip"
                  @focus="showRailTooltip($event, item.label)"
                  @blur="hideRailTooltip"
                  @click="() => { hideRailTooltip(); selectAdminTab(item.key) }"
                >
                  <component :is="item.icon" class="tw:h-4 tw:w-4 tw:shrink-0" />
                  <span v-if="!desktopSidebarCollapsed" class="tw:truncate">{{ item.label }}</span>
                </button>
              </nav>
            </div>
          </template>
        </div>

        <Teleport to="body">
          <div
            v-if="railTooltip && desktopSidebarCollapsed"
            role="tooltip"
            class="tw:pointer-events-none tw:fixed tw:z-[70] tw:-translate-y-1/2 tw:whitespace-nowrap tw:rounded-md tw:bg-foreground tw:px-2.5 tw:py-1 tw:text-xs tw:font-medium tw:text-background tw:shadow-md"
            :style="{
              left: railTooltip.left !== undefined ? `${railTooltip.left}px` : undefined,
              right: railTooltip.right !== undefined ? `${railTooltip.right}px` : undefined,
              top: `${railTooltip.y}px`,
            }"
          >
            {{ railTooltip.label }}
          </div>
        </Teleport>
      </aside>

      <!-- Main content area -->
      <div class="admin-content tw:min-w-0 tw:flex-1">
        <Statistics v-if="adminTab === 'statistics'" />
        <DatabaseManager v-else-if="adminTab === 'database'" />
        <WorkerConfig v-else-if="adminTab === 'workerconfig'" />

        <Account v-else-if="adminTab === 'account'" />
        <CreateAccount v-else-if="adminTab === 'account_create'" />
        <AccountSettings v-else-if="adminTab === 'account_settings'" />
        <SenderAccess v-else-if="adminTab === 'senderAccess'" />
        <IpBlacklistSettings v-else-if="adminTab === 'ipBlacklistSettings'" />
        <AiExtractSettings v-else-if="adminTab === 'aiExtractSettings'" />
        <Webhook v-else-if="adminTab === 'webhook'" />

        <Mails v-else-if="adminTab === 'mails'" />
        <MailsUnknow v-else-if="adminTab === 'unknow'" />
        <SendBox v-else-if="adminTab === 'sendBox'" />
        <SendMail v-else-if="adminTab === 'sendMail'" />
        <MailWebhook v-else-if="adminTab === 'mailWebhook'" />

        <UserManagement v-else-if="adminTab === 'user_management' && showUserSystem" />
        <UserSettings v-else-if="adminTab === 'user_settings' && showUserSystem" />
        <UserOauth2Settings v-else-if="adminTab === 'userOauth2Settings' && showUserSystem" />
        <RoleAddressConfig v-else-if="adminTab === 'roleAddressConfig' && showUserSystem" />
        <RedeemCodes v-else-if="adminTab === 'redeemCodes' && openSettings.enableRedeemCode" />

        <Telegram v-else-if="adminTab === 'telegram'" />
        <Maintenance v-else-if="adminTab === 'maintenance'" />

        <div v-else-if="adminTab === 'adminAccount'" class="tw:mx-auto tw:w-full tw:max-w-[600px] tw:py-4 tw:text-start">
          <div class="tw:box-border tw:space-y-4 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-5 tw:shadow-xs">
            <div class="tw:flex tw:items-start tw:gap-3">
              <span class="tw:grid tw:h-10 tw:w-10 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-brand-soft tw:text-brand">
                <ShieldCheck class="tw:h-5 tw:w-5" />
              </span>
              <div class="tw:min-w-0 tw:flex-1 tw:space-y-1">
                <div class="tw:text-sm tw:font-semibold tw:text-foreground">{{ t('loginMethod') }}</div>
                <div class="tw:text-sm tw:text-muted-foreground">{{ currentLoginMethod }}</div>
              </div>
            </div>
            <template v-if="isAdminPasswordLogin">
              <UiSeparator />
              <UiButton variant="destructive-outline" size="md" block @click="showLogoutModal = true">
                <LogOut class="tw:h-4 tw:w-4 tw:shrink-0" />
                <span>{{ t('logout') }}</span>
              </UiButton>
            </template>
          </div>
        </div>
      </div>
    </div>

    <UiDialog
      :show="showLogoutModal"
      :title="t('logoutConfirmTitle')"
      class="tw:max-w-[440px]"
      @update:show="(val: boolean) => { if (!logoutLoading) showLogoutModal = val }"
    >
      <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('logoutConfirmContent') }}</p>
      <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
        <UiButton
          variant="destructive"
          size="sm"
          class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center"
          :loading="loading || logoutLoading"
          @click="handleLogout"
        >
          {{ t('confirm') }}
        </UiButton>
      </div>
    </UiDialog>
  </div>
</template>

<style scoped>
.n-pagination {
  margin-top: 10px;
  margin-bottom: 10px;
}
</style>
