<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import {
  BarChart3,
  Bot,
  Info,
  LogOut,
  Mail,
  Mailbox,
  Menu,
  Palette,
  Rocket,
  ShieldCheck,
  Ticket,
  Users,
  Wrench,
} from '@lucide/vue'

import { useGlobalState } from '../store'
import { api } from '../api'
import { getRouterPathWithLang } from '../utils'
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
import About from './common/About.vue';
import Maintenance from './admin/Maintenance.vue';
import DatabaseManager from './admin/DatabaseManager.vue';
import Appearance from './common/Appearance.vue';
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
const showMobileNav = ref(false)

interface AdminNavItem {
  key: string
  label: string
  icon: Component
  visible?: boolean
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

const navGroups = computed<Array<{ key: string; items: AdminNavItem[] }>>(() => [
  {
    key: 'core',
    items: [
      { key: 'qucickSetup', label: t('qucickSetup'), icon: Rocket },
      { key: 'statistics', label: t('statistics'), icon: BarChart3 },
    ],
  },
  {
    key: 'mail',
    items: [
      { key: 'account', label: t('mailbox_management'), icon: Mailbox },
      { key: 'mails', label: t('mails'), icon: Mail },
      { key: 'user', label: t('user'), icon: Users, visible: showUserSystem.value },
      { key: 'redeemCodes', label: t('redeemCodes'), icon: Ticket, visible: Boolean(openSettings.value.enableRedeemCode) },
    ],
  },
  {
    key: 'system',
    items: [
      { key: 'telegram', label: t('telegram'), icon: Bot },
      { key: 'maintenance', label: t('maintenance'), icon: Wrench },
      { key: 'appearance', label: t('appearance'), icon: Palette },
      { key: 'adminAccount', label: t('adminAccount'), icon: ShieldCheck },
      { key: 'about', label: t('about'), icon: Info },
    ],
  },
].map(group => ({
  ...group,
  items: group.items.filter(item => item.visible !== false),
})).filter(group => group.items.length > 0))

const allNavItems = computed(() => navGroups.value.flatMap(g => g.items))
const activeNavItem = computed(() => allNavItems.value.find(item => item.key === adminTab.value) || allNavItems.value[0])

const selectAdminTab = (key: string) => {
  adminTab.value = key
  showMobileNav.value = false
}

let isActive = true
const needsAdminAuth = computed(() => !showAdminPage.value || showAdminAuth.value)
const redirectIfUnauthenticated = async () => {
  if (!isActive) return
  if (openSettings.value.fetched && userSettings.value.fetched && needsAdminAuth.value) {
    await router.replace(getRouterPathWithLang('/admin/login', locale.value))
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
    <div v-if="showAdminPage && !showAdminAuth" class="tw:flex tw:flex-col tw:gap-4 tw:md:flex-row tw:md:items-start tw:md:gap-5">
      <!-- Mobile section switcher -->
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-3 tw:py-2 tw:shadow-2xs tw:md:hidden">
        <div class="tw:flex tw:min-w-0 tw:items-center tw:gap-2">
          <component :is="activeNavItem.icon" v-if="activeNavItem" class="tw:h-4 tw:w-4 tw:shrink-0 tw:text-brand" />
          <span class="tw:truncate tw:text-sm tw:font-medium tw:text-foreground">{{ activeNavItem?.label }}</span>
        </div>
        <UiButton variant="outline" size="sm" @click="showMobileNav = true">
          <Menu class="tw:h-4 tw:w-4 tw:shrink-0" />
        </UiButton>
      </div>

      <!-- Desktop grouped sidebar -->
      <aside class="tw:hidden tw:w-52 tw:shrink-0 tw:flex-col tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-xs tw:md:sticky tw:md:top-20 tw:md:flex">
        <template v-for="(group, groupIdx) in navGroups" :key="group.key">
          <UiSeparator v-if="groupIdx > 0" />
          <nav class="tw:flex tw:flex-col tw:gap-0.5">
            <button
              v-for="item in group.items"
              :key="item.key"
              type="button"
              class="tw:box-border tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-lg tw:border-0 tw:px-2.5 tw:py-2 tw:text-start tw:text-[13px] tw:font-medium tw:transition-colors"
              :class="adminTab === item.key
                ? 'tw:bg-brand-soft tw:text-brand'
                : 'tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground'"
              @click="selectAdminTab(item.key)"
            >
              <component :is="item.icon" class="tw:h-4 tw:w-4 tw:shrink-0" />
              <span class="tw:truncate">{{ item.label }}</span>
            </button>
          </nav>
        </template>
      </aside>

      <!-- Mobile navigation dialog -->
      <UiDialog v-model:show="showMobileNav" :title="activeNavItem?.label || t('adminAccount')" class="tw:max-w-[360px]">
        <div class="tw:flex tw:flex-col tw:gap-2.5">
          <template v-for="(group, groupIdx) in navGroups" :key="group.key">
            <UiSeparator v-if="groupIdx > 0" />
            <nav class="tw:flex tw:flex-col tw:gap-1">
              <button
                v-for="item in group.items"
                :key="item.key"
                type="button"
                class="tw:box-border tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-lg tw:border-0 tw:px-3 tw:py-2.5 tw:text-start tw:text-sm tw:font-medium tw:transition-colors"
                :class="adminTab === item.key
                  ? 'tw:bg-brand-soft tw:text-brand'
                  : 'tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground'"
                @click="selectAdminTab(item.key)"
              >
                <component :is="item.icon" class="tw:h-4 tw:w-4 tw:shrink-0" />
                <span class="tw:truncate">{{ item.label }}</span>
              </button>
            </nav>
          </template>
        </div>
      </UiDialog>

      <!-- Main content area -->
      <div class="admin-content tw:min-w-0 tw:flex-1">
        <template v-if="adminTab === 'qucickSetup'">
          <n-tabs key="quick-setup-tabs" type="bar" justify-content="center" animated>
            <n-tab-pane name="database" :tab="t('database')">
              <DatabaseManager />
            </n-tab-pane>
            <n-tab-pane name="account_settings" :tab="t('mailbox_settings')">
              <AccountSettings />
            </n-tab-pane>
            <n-tab-pane v-if="showUserSystem" name="user_settings" :tab="t('user_settings')">
              <UserSettings />
            </n-tab-pane>
            <n-tab-pane name="workerconfig" :tab="t('workerconfig')">
              <WorkerConfig />
            </n-tab-pane>
          </n-tabs>
        </template>

        <template v-else-if="adminTab === 'account'">
          <n-tabs key="account-tabs" type="bar" justify-content="center" animated>
            <n-tab-pane name="account" :tab="t('mailbox_list')">
              <Account />
            </n-tab-pane>
            <n-tab-pane name="account_create" :tab="t('mailbox_create')">
              <CreateAccount />
            </n-tab-pane>
            <n-tab-pane name="account_settings" :tab="t('mailbox_settings')">
              <AccountSettings />
            </n-tab-pane>
            <n-tab-pane name="senderAccess" :tab="t('senderAccess')">
              <SenderAccess />
            </n-tab-pane>
            <n-tab-pane name="ipBlacklistSettings" :tab="t('ipBlacklistSettings')">
              <IpBlacklistSettings />
            </n-tab-pane>
            <n-tab-pane name="aiExtractSettings" :tab="t('aiExtractSettings')">
              <AiExtractSettings />
            </n-tab-pane>
            <n-tab-pane name="webhook" :tab="t('webhookSettings')">
              <Webhook />
            </n-tab-pane>
          </n-tabs>
        </template>

        <template v-else-if="adminTab === 'user' && showUserSystem">
          <n-tabs key="user-tabs" type="bar" justify-content="center" animated>
            <n-tab-pane name="user_management" :tab="t('user_management')">
              <UserManagement />
            </n-tab-pane>
            <n-tab-pane name="user_settings" :tab="t('user_settings')">
              <UserSettings />
            </n-tab-pane>
            <n-tab-pane name="userOauth2Settings" :tab="t('userOauth2Settings')">
              <UserOauth2Settings />
            </n-tab-pane>
            <n-tab-pane name="roleAddressConfig" :tab="t('roleAddressConfig')">
              <RoleAddressConfig />
            </n-tab-pane>
          </n-tabs>
        </template>

        <template v-else-if="adminTab === 'mails'">
          <n-tabs key="mails-tabs" type="bar" justify-content="center" animated>
            <n-tab-pane name="mails" :tab="t('mails')">
              <Mails />
            </n-tab-pane>
            <n-tab-pane name="unknow" :tab="t('unknow')">
              <MailsUnknow />
            </n-tab-pane>
            <n-tab-pane name="sendBox" :tab="t('sendBox')">
              <SendBox />
            </n-tab-pane>
            <n-tab-pane name="sendMail" :tab="t('sendMail')">
              <SendMail />
            </n-tab-pane>
            <n-tab-pane name="mailWebhook" :tab="t('mailWebhook')">
              <MailWebhook />
            </n-tab-pane>
          </n-tabs>
        </template>

        <template v-else-if="adminTab === 'telegram'">
          <Telegram />
        </template>

        <template v-else-if="adminTab === 'statistics'">
          <Statistics />
        </template>

        <template v-else-if="adminTab === 'redeemCodes' && openSettings.enableRedeemCode">
          <RedeemCodes />
        </template>

        <template v-else-if="adminTab === 'maintenance'">
          <n-tabs key="maintenance-tabs" type="bar" justify-content="center" animated>
            <n-tab-pane name="database" :tab="t('database')">
              <DatabaseManager />
            </n-tab-pane>
            <n-tab-pane name="workerconfig" :tab="t('workerconfig')">
              <WorkerConfig />
            </n-tab-pane>
            <n-tab-pane name="maintenance" :tab="t('maintenance')">
              <Maintenance />
            </n-tab-pane>
          </n-tabs>
        </template>

        <template v-else-if="adminTab === 'appearance'">
          <Appearance />
        </template>

        <template v-else-if="adminTab === 'adminAccount'">
          <div class="tw:mx-auto tw:w-full tw:max-w-[600px] tw:py-4 tw:text-start">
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
        </template>

        <template v-else-if="adminTab === 'about'">
          <About />
        </template>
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

@media (max-width: 640px) {
  .admin-content :deep(.n-tabs-tab) {
    padding-left: 10px;
    padding-right: 10px;
    font-size: 13px;
  }
}
</style>
