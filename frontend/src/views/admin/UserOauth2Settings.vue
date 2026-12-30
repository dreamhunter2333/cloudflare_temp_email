<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { ChevronDown, KeyRound, Plus, Trash2 } from '@lucide/vue'

import { api } from '../../api'
import constant from '../../constant'
import { UserOauth2Settings } from '../../models'
import { getErrorMessage } from '../../utils'
import { sanitizeHtml } from '../../utils/sanitize-html'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import UiSettingsCard from '@/components/ui/UiSettingsCard.vue'
import UiStringList from '@/components/ui/UiStringList.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

const message = useMessage()
const { t } = useScopedI18n('views.admin.UserOauth2Settings')
const { t: adminT } = useScopedI18n('views.Admin')

const OAUTH2_ICONS: Record<string, string> = {
  github: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>',
  linuxdo: '<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em"><g><path d="m7.44,0s.09,0,.13,0c.09,0,.19,0,.28,0,.14,0,.29,0,.43,0,.09,0,.18,0,.27,0q.12,0,.25,0t.26.08c.15.03.29.06.44.08,1.97.38,3.78,1.47,4.95,3.11.04.06.09.12.13.18.67.96,1.15,2.11,1.3,3.28q0,.19.09.26c0,.15,0,.29,0,.44,0,.04,0,.09,0,.13,0,.09,0,.19,0,.28,0,.14,0,.29,0,.43,0,.09,0,.18,0,.27,0,.08,0,.17,0,.25q0,.19-.08.26c-.03.15-.06.29-.08.44-.38,1.97-1.47,3.78-3.11,4.95-.06.04-.12.09-.18.13-.96.67-2.11,1.15-3.28,1.3q-.19,0-.26.09c-.15,0-.29,0-.44,0-.04,0-.09,0-.13,0-.09,0-.19,0-.28,0-.14,0-.29,0-.43,0-.09,0-.18,0-.27,0-.08,0-.17,0-.25,0q-.19,0-.26-.08c-.15-.03-.29-.06-.44-.08-1.97-.38-3.78-1.47-4.95-3.11q-.07-.09-.13-.18c-.67-.96-1.15-2.11-1.3-3.28q0-.19-.09-.26c0-.15,0-.29,0-.44,0-.04,0-.09,0-.13,0-.09,0-.19,0-.28,0-.14,0-.29,0-.43,0-.09,0-.18,0-.27,0-.08,0-.17,0-.25q0-.19.08-.26c.03-.15.06-.29.08-.44.38-1.97,1.47-3.78,3.11-4.95.06-.04.12-.09.18-.13C4.42.73,5.57.26,6.74.1,7,.07,7.15,0,7.44,0Z" fill="#EFEFEF"/><path d="m1.27,11.33h13.45c-.94,1.89-2.51,3.21-4.51,3.88-1.99.59-3.96.37-5.8-.57-1.25-.7-2.67-1.9-3.14-3.3Z" fill="#FEB005"/><path d="m12.54,1.99c.87.7,1.82,1.59,2.18,2.68H1.27c.87-1.74,2.33-3.13,4.2-3.78,2.44-.79,5-.47,7.07,1.1Z" fill="#1D1D1F"/></g></svg>',
  authentik: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 2.18l7 3.12v4.7c0 4.83-3.23 9.36-7 10.57-3.77-1.21-7-5.74-7-10.57V6.3l7-3.12zM11 7v6h2V7h-2zm0 8v2h2v-2h-2z"/></svg>',
}

const mailAllowOptions = constant.COMMOM_MAIL.map(item => ({ label: item, value: item }))

const providerTypes = [
  { value: 'github', label: 'Github' },
  { value: 'linuxdo', label: 'Linux Do' },
  { value: 'authentik', label: 'Authentik' },
  { value: 'custom', label: 'Custom' },
]

const userOauth2Settings = ref<UserOauth2Settings[]>([])
const initialLoading = ref(true)
const saving = ref(false)
const showAddOauth2 = ref(false)
const newOauth2Name = ref('')
const newOauth2Type = ref('custom')
const expandedIndex = ref<number | null>(0)
const pendingDeleteIndex = ref<number | null>(null)

const fetchData = async () => {
  try {
    const res = await api.fetch<UserOauth2Settings[]>('/admin/user_oauth2_settings')
    userOauth2Settings.value = Array.isArray(res) ? res : []
    expandedIndex.value = userOauth2Settings.value.length > 0 ? 0 : null
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    initialLoading.value = false
  }
}

const save = async () => {
  if (saving.value) return
  saving.value = true
  try {
    await api.fetch('/admin/user_oauth2_settings', {
      method: 'POST',
      body: JSON.stringify(userOauth2Settings.value),
    })
    message.success(t('successTip'))
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    saving.value = false
  }
}

const addNewOauth2 = () => {
  if (initialLoading.value || saving.value) return
  const templates: Record<string, Partial<UserOauth2Settings>> = {
    github: {
      authorizationURL: 'https://github.com/login/oauth/authorize',
      accessTokenURL: 'https://github.com/login/oauth/access_token',
      accessTokenFormat: 'json',
      userInfoURL: 'https://api.github.com/user',
      userEmailKey: 'email',
      scope: 'user:email',
      icon: OAUTH2_ICONS.github,
    },
    linuxdo: {
      authorizationURL: 'https://connect.linux.do/oauth2/authorize',
      accessTokenURL: 'https://connect.linux.do/oauth2/token',
      accessTokenFormat: 'urlencoded',
      userInfoURL: 'https://connect.linux.do/api/user',
      userEmailKey: 'id',
      scope: 'user',
      enableEmailFormat: true,
      userEmailFormat: '^(.+)$',
      userEmailReplace: 'linux_do_$1@oauth.linux.do',
      icon: OAUTH2_ICONS.linuxdo,
    },
    authentik: {
      authorizationURL: 'https://youdomain/application/o/authorize/',
      accessTokenURL: 'https://youdomain/application/o/token/',
      accessTokenFormat: 'urlencoded',
      userInfoURL: 'https://youdomain/application/o/userinfo/',
      userEmailKey: 'email',
      scope: 'email openid',
      icon: OAUTH2_ICONS.authentik,
    },
    custom: {},
  }
  const template = templates[newOauth2Type.value] || {}
  userOauth2Settings.value.push({
    name: newOauth2Name.value,
    icon: '',
    clientID: '',
    clientSecret: '',
    authorizationURL: '',
    accessTokenURL: '',
    accessTokenFormat: '',
    userInfoURL: '',
    userEmailKey: '',
    redirectURL: `${window.location.origin}/user/oauth2/callback`,
    logoutURL: '',
    scope: '',
    enableEmailFormat: false,
    userEmailFormat: '',
    userEmailReplace: '',
    enableMailAllowList: false,
    mailAllowList: [...constant.COMMOM_MAIL],
    ...template,
  } as UserOauth2Settings)
  expandedIndex.value = userOauth2Settings.value.length - 1
  newOauth2Name.value = ''
  showAddOauth2.value = false
}

const confirmDeleteProvider = () => {
  if (pendingDeleteIndex.value === null) return
  const idx = pendingDeleteIndex.value
  userOauth2Settings.value.splice(idx, 1)
  if (expandedIndex.value === idx) {
    expandedIndex.value = userOauth2Settings.value.length > 0 ? 0 : null
  } else if (expandedIndex.value !== null && expandedIndex.value > idx) {
    expandedIndex.value -= 1
  }
  pendingDeleteIndex.value = null
}

const accessTokenFormatOptions = [
  { label: 'json', value: 'json' },
  { label: 'urlencoded', value: 'urlencoded' },
]

onMounted(async () => {
  await fetchData()
})
</script>

<template>
  <div>
    <UiDialog
      :show="showAddOauth2"
      :title="t('addOauth2')"
      class="tw:max-w-[460px]"
      @update:show="(val: boolean) => { showAddOauth2 = val }"
    >
      <div class="tw:space-y-4">
        <div class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('name') }} *</label>
          <UiInput v-model="newOauth2Name" size="sm" />
        </div>
        <div class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('oauth2Type') }} *</label>
          <div class="tw:grid tw:grid-cols-2 tw:gap-2 tw:sm:grid-cols-4">
            <button
              v-for="pt in providerTypes"
              :key="pt.value"
              type="button"
              :aria-pressed="newOauth2Type === pt.value"
              class="tw:cursor-pointer tw:rounded-lg tw:border tw:px-3 tw:py-2 tw:text-xs tw:font-medium tw:transition-colors"
              :class="newOauth2Type === pt.value
                ? 'tw:border-brand tw:bg-brand-soft tw:text-brand'
                : 'tw:border-border tw:bg-background tw:text-foreground tw:hover:bg-accent'"
              @click="newOauth2Type = pt.value"
            >
              {{ pt.label }}
            </button>
          </div>
        </div>
        <div class="tw:flex tw:justify-end tw:gap-2 tw:pt-2">
          <UiButton variant="brand" size="sm" @click="addNewOauth2">
            <Plus class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('addOauth2') }}</span>
          </UiButton>
        </div>
      </div>
    </UiDialog>

    <UiDialog
      :show="pendingDeleteIndex !== null"
      :title="t('delete')"
      class="tw:max-w-[380px]"
      @update:show="(val: boolean) => { if (!val) pendingDeleteIndex = null }"
    >
      <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">
        {{ t('delete') }}: {{ pendingDeleteIndex !== null ? userOauth2Settings[pendingDeleteIndex]?.name : '' }}?
      </p>
      <div class="tw:mt-4 tw:flex tw:justify-end tw:gap-2">
        <UiButton variant="outline" size="sm" @click="pendingDeleteIndex = null">
          {{ adminT('cancel') }}
        </UiButton>
        <UiButton variant="destructive" size="sm" @click="confirmDeleteProvider">
          {{ t('delete') }}
        </UiButton>
      </div>
    </UiDialog>

    <UiSettingsCard
      :title="adminT('userOauth2Settings')"
      :save-label="t('save')"
      :saving="saving"
      :loading="initialLoading"
      @save="save"
    >
      <template #actions>
        <UiButton variant="outline" size="sm" :disabled="initialLoading || saving" @click="showAddOauth2 = true">
          <Plus class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
          <span>{{ t('addOauth2') }}</span>
        </UiButton>
      </template>

      <UiAlert variant="warning" closable>
        {{ t('tip') }}
      </UiAlert>

      <div
        v-if="userOauth2Settings.length === 0"
        class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:rounded-xl tw:border tw:border-dashed tw:border-border tw:bg-muted/15 tw:px-6 tw:py-10 tw:text-center"
      >
        <span class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
          <KeyRound class="tw:h-6 tw:w-6" />
        </span>
        <p class="tw:m-0 tw:text-sm tw:font-medium tw:text-foreground">{{ adminT('userOauth2Settings') }}</p>
        <UiButton variant="brand" size="sm" @click="showAddOauth2 = true">
          <Plus class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
          <span>{{ t('addOauth2') }}</span>
        </UiButton>
      </div>

      <div v-else class="tw:space-y-3">
        <div
          v-for="(item, index) in userOauth2Settings"
          :key="index"
          class="tw:overflow-hidden tw:rounded-xl tw:border tw:border-border tw:bg-background"
        >
          <div
            role="button"
            tabindex="0"
            :aria-expanded="expandedIndex === index"
            class="tw:flex tw:cursor-pointer tw:items-center tw:justify-between tw:gap-2 tw:bg-muted/25 tw:px-4 tw:py-3"
            @click="expandedIndex = expandedIndex === index ? null : index"
            @keydown.enter.self.prevent="expandedIndex = expandedIndex === index ? null : index"
            @keydown.space.self.prevent="expandedIndex = expandedIndex === index ? null : index"
          >
            <div class="tw:flex tw:min-w-0 tw:items-center tw:gap-2.5">
              <ChevronDown
                class="tw:h-4 tw:w-4 tw:shrink-0 tw:text-muted-foreground tw:transition-transform"
                :class="expandedIndex === index ? 'tw:rotate-0' : 'tw:-rotate-90'"
              />
              <span v-if="item.icon" class="oauth2-icon-preview tw:h-6 tw:w-6" v-html="sanitizeHtml(item.icon)" />
              <span class="tw:truncate tw:text-sm tw:font-semibold tw:text-foreground">
                {{ item.name || `#${index + 1}` }}
              </span>
              <UiBadge v-if="item.accessTokenFormat" variant="outline" class="tw:font-mono">
                {{ item.accessTokenFormat }}
              </UiBadge>
            </div>
            <UiButton
              variant="destructive-outline"
              size="xs"
              :aria-label="t('delete')"
              :title="t('delete')"
              @click.stop="pendingDeleteIndex = index"
            >
              <Trash2 class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
              <span>{{ t('delete') }}</span>
            </UiButton>
          </div>

          <div v-if="expandedIndex === index" class="tw:space-y-3.5 tw:border-t tw:border-border tw:p-4">
            <div class="tw:grid tw:grid-cols-1 tw:gap-3.5 tw:sm:grid-cols-2">
              <div class="tw:space-y-1.5">
                <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('name') }} *</label>
                <UiInput v-model="item.name" size="sm" />
              </div>
              <div class="tw:space-y-1.5">
                <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">Access Token Params Format *</label>
                <UiSelect v-model="item.accessTokenFormat" :options="accessTokenFormatOptions" size="sm" />
              </div>
            </div>

            <div class="tw:space-y-1.5">
              <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('icon') }}</label>
                <span v-if="item.icon" class="oauth2-icon-preview" :title="t('iconPreview')" v-html="sanitizeHtml(item.icon)" />
              </div>
              <textarea
                v-model="item.icon"
                rows="2"
                class="tw:box-border tw:w-full tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-3 tw:py-2 tw:font-mono tw:text-xs tw:text-foreground tw:outline-none tw:transition-colors tw:focus:border-ring"
              />
            </div>

            <div class="tw:grid tw:grid-cols-1 tw:gap-3.5 tw:sm:grid-cols-2">
              <div class="tw:space-y-1.5">
                <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">Client ID *</label>
                <UiInput v-model="item.clientID" size="sm" />
              </div>
              <div class="tw:space-y-1.5">
                <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">Client Secret *</label>
                <UiInput v-model="item.clientSecret" size="sm" />
              </div>
            </div>

            <div class="tw:space-y-1.5">
              <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">Authorization URL *</label>
              <UiInput v-model="item.authorizationURL" size="sm" />
            </div>
            <div class="tw:space-y-1.5">
              <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">Access Token URL *</label>
              <UiInput v-model="item.accessTokenURL" size="sm" />
            </div>
            <div class="tw:space-y-1.5">
              <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">User Info URL *</label>
              <UiInput v-model="item.userInfoURL" size="sm" />
            </div>
            <div class="tw:space-y-1.5">
              <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">User Email Key (Support JSONPATH like $[0].email) *</label>
              <UiInput v-model="item.userEmailKey" size="sm" />
            </div>

            <div class="tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
              <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
                <div class="tw:min-w-0 tw:flex-1">
                  <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableEmailFormat') }}</div>
                  <p class="tw:mt-0.5 tw:mb-0 tw:text-xs tw:text-muted-foreground">{{ t('userEmailFormatTip') }}</p>
                </div>
                <UiSwitch v-model="item.enableEmailFormat" :aria-label="t('enableEmailFormat')" />
              </div>
              <div v-if="item.enableEmailFormat" class="tw:mt-3 tw:grid tw:grid-cols-1 tw:gap-3 tw:sm:grid-cols-2">
                <div class="tw:space-y-1.5">
                  <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('userEmailFormat') }}</label>
                  <UiInput v-model="item.userEmailFormat" size="sm" :placeholder="'^(.+)@old\\.com$'" :title="t('userEmailFormatTip')" />
                </div>
                <div class="tw:space-y-1.5">
                  <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('userEmailReplace') }}</label>
                  <UiInput v-model="item.userEmailReplace" size="sm" placeholder="$1@new.com" :title="t('userEmailFormatTip')" />
                </div>
              </div>
            </div>

            <div class="tw:grid tw:grid-cols-1 tw:gap-3.5 tw:sm:grid-cols-2">
              <div class="tw:space-y-1.5">
                <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">Redirect URL *</label>
                <UiInput v-model="item.redirectURL" size="sm" />
              </div>
              <div class="tw:space-y-1.5">
                <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">Scope *</label>
                <UiInput v-model="item.scope" size="sm" />
              </div>
            </div>

            <div class="tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
              <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
                <div class="tw:min-w-0 tw:flex-1">
                  <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableMailAllowList') }}</div>
                  <p class="tw:mt-0.5 tw:mb-0 tw:text-xs tw:text-muted-foreground">{{ t('manualInputPrompt') }}</p>
                </div>
                <UiSwitch v-model="item.enableMailAllowList" :aria-label="t('enableMailAllowList')" />
              </div>
              <div v-if="item.enableMailAllowList" class="tw:mt-3 tw:space-y-1.5">
                <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('mailAllowList') }}</label>
                <UiStringList
                  v-model="item.mailAllowList"
                  :options="mailAllowOptions"
                  :placeholder="t('mailAllowList')"
                  :empty-text="t('manualInputPrompt')"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </UiSettingsCard>
  </div>
</template>

<style scoped>
.oauth2-icon-preview {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 4px;
}

.oauth2-icon-preview :deep(svg) {
  width: 100%;
  height: 100%;
}
</style>
